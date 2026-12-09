/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Codara contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { Codicon } from '../../../../base/common/codicons.js';
import { localize2 } from '../../../../nls.js';
import { Action2, registerAction2 } from '../../../../platform/actions/common/actions.js';
import { experimentChannelName, IExperimentService } from '../../../../platform/codaraLab/common/experimentService.js';
import { SyncDescriptor } from '../../../../platform/instantiation/common/descriptors.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { registerMainProcessRemoteService } from '../../../../platform/ipc/electron-browser/services.js';
import { Registry } from '../../../../platform/registry/common/platform.js';
import { ViewPaneContainer } from '../../../browser/parts/views/viewPaneContainer.js';
import { IsSessionsWindowContext } from '../../../common/contextkeys.js';
import { Extensions, IViewContainersRegistry, IViewsRegistry, ViewContainerLocation } from '../../../common/views.js';
import { IViewsService } from '../../../services/views/common/viewsService.js';
import { IWorkbenchModeService, WorkbenchModeContext, WorkbenchModeViewContainers } from '../../../services/workbenchMode/common/workbenchMode.js';
import { ExperimentsView } from './experimentsView.js';

registerMainProcessRemoteService(IExperimentService, experimentChannelName);

const containerId = WorkbenchModeViewContainers.lab;
const container = Registry.as<IViewContainersRegistry>(Extensions.ViewContainersRegistry).registerViewContainer({
	id: containerId,
	title: localize2('codaraLab.container', "LAB"),
	icon: Codicon.beaker,
	ctorDescriptor: new SyncDescriptor(ViewPaneContainer, [containerId, { mergeViewWithContainerWhenSingleView: true }]),
	hideIfEmpty: true,
	order: 0,
}, ViewContainerLocation.Sidebar);

Registry.as<IViewsRegistry>(Extensions.ViewsRegistry).registerViews([{
	id: ExperimentsView.ID,
	name: localize2('codaraLab.experiments', "Experiments"),
	ctorDescriptor: new SyncDescriptor(ExperimentsView),
	when: WorkbenchModeContext.isEqualTo('lab'),
	canToggleVisibility: false,
	canMoveView: false,
}], container);

registerAction2(class OpenLabAction extends Action2 {
	constructor() {
		super({
			id: 'workbench.action.codaraLab.open',
			title: localize2('codaraLab.open', "LAB: Open Experiments"),
			precondition: IsSessionsWindowContext.negate(),
			f1: true,
		});
	}

	override async run(accessor: ServicesAccessor): Promise<void> {
		const modes = accessor.get(IWorkbenchModeService);
		const views = accessor.get(IViewsService);
		modes.setMode('lab');
		await views.openView(ExperimentsView.ID, true);
	}
});
