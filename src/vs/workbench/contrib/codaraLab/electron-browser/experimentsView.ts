/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Codara contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import './media/experimentsView.css';
import { $, append, clearNode } from '../../../../base/browser/dom.js';
import { Button } from '../../../../base/browser/ui/button/button.js';
import { toErrorMessage } from '../../../../base/common/errorMessage.js';
import { DisposableStore } from '../../../../base/common/lifecycle.js';
import { Schemas } from '../../../../base/common/network.js';
import { URI } from '../../../../base/common/uri.js';
import { localize } from '../../../../nls.js';
import { IExperimentService } from '../../../../platform/codaraLab/common/experimentService.js';
import { IExperiment } from '../../../../platform/codaraLab/common/experimentTypes.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { IContextKeyService } from '../../../../platform/contextkey/common/contextkey.js';
import { IContextMenuService } from '../../../../platform/contextview/browser/contextView.js';
import { IDialogService, IFileDialogService } from '../../../../platform/dialogs/common/dialogs.js';
import { IHoverService } from '../../../../platform/hover/browser/hover.js';
import { IInstantiationService } from '../../../../platform/instantiation/common/instantiation.js';
import { IKeybindingService } from '../../../../platform/keybinding/common/keybinding.js';
import { IOpenerService } from '../../../../platform/opener/common/opener.js';
import { IQuickInputService } from '../../../../platform/quickinput/common/quickInput.js';
import { defaultButtonStyles } from '../../../../platform/theme/browser/defaultStyles.js';
import { IThemeService } from '../../../../platform/theme/common/themeService.js';
import { IViewPaneOptions, ViewPane } from '../../../browser/parts/views/viewPane.js';
import { IViewDescriptorService } from '../../../common/views.js';
import { IHostService } from '../../../services/host/browser/host.js';

export class ExperimentsView extends ViewPane {
	static readonly ID = 'codaraLab.experiments';

	private readonly itemDisposables = this._register(new DisposableStore());
	private createButton!: Button;
	private refreshButton!: Button;
	private status!: HTMLElement;
	private history!: HTMLElement;
	private busy = false;
	private expandedId: string | undefined;

	constructor(
		options: IViewPaneOptions,
		@IKeybindingService keybindings: IKeybindingService,
		@IContextMenuService contextMenu: IContextMenuService,
		@IConfigurationService configuration: IConfigurationService,
		@IContextKeyService contextKeys: IContextKeyService,
		@IViewDescriptorService descriptors: IViewDescriptorService,
		@IInstantiationService instantiation: IInstantiationService,
		@IOpenerService opener: IOpenerService,
		@IThemeService theme: IThemeService,
		@IHoverService hover: IHoverService,
		@IExperimentService private readonly experiments: IExperimentService,
		@IFileDialogService private readonly files: IFileDialogService,
		@IDialogService private readonly dialogs: IDialogService,
		@IHostService private readonly host: IHostService,
		@IQuickInputService private readonly quickInput: IQuickInputService,
	) {
		super(options, keybindings, contextMenu, configuration, contextKeys, descriptors, instantiation, opener, theme, hover);
	}

	protected override renderBody(container: HTMLElement): void {
		super.renderBody(container);
		const section = append(container, $('.codara-experiments'));
		append(section, $('h2', undefined, localize('codaraLab.title', "Experiments")));
		append(section, $('p.codara-experiments-hint', undefined, localize('codaraLab.hint', "Start from the committed HEAD of a local Git repository. Uncommitted changes stay in the source folder.")));
		const actions = append(section, $('.codara-experiments-actions'));
		this.createButton = this.addButton(this._store, actions, localize('codaraLab.new', "New Experiment"), () => this.create(), false);
		this.refreshButton = this.addButton(this._store, actions, localize('codaraLab.refresh', "Refresh"), () => this.refresh());
		this.status = append(section, $('p.codara-experiments-status', { role: 'status' }));
		this.history = append(section, $('.codara-experiments-history'));
		void this.run(() => this.refresh());
	}

	override focus(): void {
		super.focus();
		this.createButton?.focus();
	}

	private addButton(store: DisposableStore, parent: HTMLElement, label: string, action: () => Promise<void>, secondary = true): Button {
		const button = store.add(new Button(parent, { ...defaultButtonStyles, secondary }));
		button.label = label;
		store.add(button.onDidClick(() => void this.run(action)));
		return button;
	}

	private async run(action: () => Promise<void>): Promise<void> {
		if (this.busy || this._store.isDisposed) {
			return;
		}
		this.busy = true;
		this.createButton.enabled = this.refreshButton.enabled = false;
		this.status.classList.remove('error');
		this.status.textContent = '';
		try {
			await action();
		} catch (error) {
			this.status.classList.add('error');
			this.status.textContent = toErrorMessage(error);
		} finally {
			this.busy = false;
			this.createButton.enabled = this.refreshButton.enabled = true;
		}
	}

	private async create(): Promise<void> {
		const picked = await this.files.showOpenDialog({
			title: localize('codaraLab.pick', "Select a local Git repository"),
			canSelectFiles: false, canSelectFolders: true, canSelectMany: false, availableFileSystems: [Schemas.file],
		});
		const folder = picked?.[0];
		if (!folder || folder.scheme !== Schemas.file || folder.authority) {
			return;
		}
		const name = await this.quickInput.input({
			title: localize('codaraLab.name', "Name the experiment"),
			validateInput: async value => value.trim().length > 0 && value.trim().length <= 100
				? undefined : localize('codaraLab.nameLength', "Enter a name of 1 to 100 characters."),
		});
		if (name === undefined) {
			return;
		}
		const condition = await this.quickInput.input({
			title: localize('codaraLab.acceptance', "Set an acceptance condition"),
			placeHolder: localize('codaraLab.acceptanceOptional', "Optional. Press Enter to skip."),
			validateInput: async value => value.length <= 500 ? undefined : localize('codaraLab.acceptanceLength', "Enter up to 500 characters."),
		});
		if (condition === undefined) {
			return;
		}
		this.status.textContent = localize('codaraLab.creating', "Creating the Git worktree…");
		try {
			const item = await this.experiments.create({
				repositoryPath: folder.fsPath, name, acceptance: condition.trim() ? [condition.trim()] : [],
			});
			this.expandedId = item.id;
		} catch (error) {
			await this.refresh();
			throw error;
		}
		await this.refresh();
		this.status.textContent = localize('codaraLab.created', "Experiment created.");
	}

	private async refresh(): Promise<void> {
		const items = await this.experiments.list();
		if (this._store.isDisposed) {
			return;
		}
		this.itemDisposables.clear();
		clearNode(this.history);
		append(this.history, $('h3', undefined, localize('codaraLab.history', "History")));
		if (!items.length) {
			append(this.history, $('p.codara-experiments-hint', undefined, localize('codaraLab.empty', "Your experiments will appear here.")));
		}
		for (const item of items) {
			this.renderExperiment(item);
		}
	}

	private renderExperiment(item: IExperiment): void {
		const entry = append(this.history, $<HTMLDetailsElement>('details.codara-experiments-entry'));
		entry.open = item.id === this.expandedId;
		const labels: Record<IExperiment['state'], string> = {
			creating: localize('codaraLab.stateCreating', "Creation incomplete"),
			ready: localize('codaraLab.stateReady', "Ready"),
			failed: localize('codaraLab.stateFailed', "Setup failed"),
			removing: localize('codaraLab.stateRemoving', "Removal incomplete"),
			removed: localize('codaraLab.stateRemoved', "Workspace removed"),
		};
		const summary = append(entry, $('summary', undefined, item.name));
		append(summary, $('span.codara-experiments-state', undefined, labels[item.state]));
		const facts = append(entry, $('dl'));
		const rows = [
			[localize('codaraLab.createdAt', "Created"), new Date(item.createdAt).toLocaleString()],
			[localize('codaraLab.source', "Source"), item.baseline.repositoryPath],
			[localize('codaraLab.commit', "Commit"), item.baseline.commit],
			[localize('codaraLab.ref', "Source ref"), item.baseline.sourceRef ?? localize('codaraLab.detached', "Detached HEAD")],
			[localize('codaraLab.workspace', "Worktree"), item.workspacePath],
			[localize('codaraLab.git', "Git"), item.environment.gitVersion],
		];
		for (const [key, value] of rows) {
			append(facts, $('dt', undefined, key));
			append(facts, $('dd', undefined, value));
		}
		if (item.acceptance.length) {
			append(entry, $('h4', undefined, localize('codaraLab.conditions', "Acceptance conditions")));
			const list = append(entry, $('ul'));
			for (const condition of item.acceptance) {
				append(list, $('li', undefined, condition.description));
			}
		}
		if (item.failure) {
			append(entry, $('p.codara-experiments-error', undefined, item.failure));
		}
		if (item.state === 'removed') {
			return;
		}
		const actions = append(entry, $('.codara-experiments-actions'));
		if (item.state === 'ready') {
			this.addButton(this.itemDisposables, actions, localize('codaraLab.openWorktree', "Open Worktree"), async () => {
				const folderUri = URI.file(await this.experiments.resolveWorkspace(item.id));
				await this.host.openWindow([{ folderUri }], { forceNewWindow: true });
			});
		}
		this.addButton(this.itemDisposables, actions, localize('codaraLab.remove', "Remove Worktree"), async () => {
			const confirmation = await this.dialogs.confirm({
				type: 'warning',
				message: localize('codaraLab.confirmRemove', "Remove this experiment worktree?"),
				detail: localize('codaraLab.confirmDetail', "{0}\n\nClose the worktree window before removing it. Codara keeps the experiment history and only removes a clean worktree at its original commit.", item.workspacePath),
				primaryButton: localize('codaraLab.removeButton', "Remove Worktree"),
			});
			if (confirmation.confirmed) {
				this.expandedId = item.id;
				try {
					await this.experiments.removeWorkspace(item.id);
				} finally {
					await this.refresh();
				}
				this.refreshButton.focus();
				this.status.textContent = localize('codaraLab.removed', "Worktree removed. Experiment history kept.");
			}
		});
	}
}
