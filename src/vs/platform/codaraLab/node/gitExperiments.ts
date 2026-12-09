/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Codara contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { execFile } from 'child_process';
import { randomUUID } from 'crypto';
import { constants } from 'fs';
import { access, lstat, mkdir, readFile, readdir, realpath, rename, unlink, writeFile } from 'fs/promises';
import { delimiter, isAbsolute, join, relative, resolve, sep } from '../../../base/common/path.js';
import type { ICreateExperimentRequest, IExperiment } from '../common/experimentTypes.js';

const experimentId = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const commitId = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/;

type StoredExperiment = IExperiment & { readonly gitCommonPath: string };

function within(parent: string, child: string): boolean {
	const difference = relative(parent, child);
	return !isAbsolute(difference) && difference !== '..' && !difference.startsWith(`..${sep}`);
}

function isLocalPath(path: unknown): path is string {
	return typeof path === 'string' && isAbsolute(path) && !/^[\\/]{2}|[\0\r\n]/.test(path);
}

async function statIfPresent(path: string) {
	try {
		return await lstat(path);
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
			throw error;
		}
		return undefined;
	}
}

class ExperimentGit {
	private executable: string | undefined;

	private async findExecutable(): Promise<string> {
		for (const entry of (process.env.PATH ?? '').split(delimiter)) {
			const directory = entry.replace(/^"|"$/g, '');
			if (!isLocalPath(directory)) {
				continue;
			}
			const candidate = join(directory, process.platform === 'win32' ? 'git.exe' : 'git');
			try {
				await access(candidate, constants.X_OK);
				if ((await lstat(await realpath(candidate))).isFile()) {
					return candidate;
				}
			} catch {
				// A PATH entry need not exist or contain Git.
			}
		}
		throw new Error('Git was not found on PATH. Install Git and restart Codara.');
	}

	async run(repositoryPath: string | undefined, args: readonly string[], allowedExit?: number, config: Readonly<Record<string, string>> = {}): Promise<string> {
		const executable = this.executable ??= await this.findExecutable();
		const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key)));
		const entries = Object.entries(config);
		env.GIT_CONFIG_COUNT = String(entries.length);
		for (const [index, [key, value]] of entries.entries()) {
			env[`GIT_CONFIG_KEY_${index}`] = key;
			env[`GIT_CONFIG_VALUE_${index}`] = value;
		}
		const invocation = [
			'--no-pager', '-c', 'core.hooksPath=/dev/null', '-c', 'core.fsmonitor=false',
			'-c', 'submodule.recurse=false', '-c', 'core.sparseCheckout=false',
			...(repositoryPath ? ['-C', repositoryPath] : []), ...args,
		];
		return new Promise<string>((resolve, reject) => {
			execFile(executable, invocation, {
				env: { ...env, GIT_TERMINAL_PROMPT: '0', GIT_NO_LAZY_FETCH: '1', GIT_OPTIONAL_LOCKS: '0', LC_ALL: 'C' },
				windowsHide: true, timeout: 120_000, maxBuffer: 8 * 1024 * 1024,
			}, (error, stdout, stderr) => {
				if (!error || (allowedExit !== undefined && error.code === allowedExit)) {
					resolve(stdout);
					return;
				}
				const detail = stderr.trim().slice(0, 1500) || (error.killed ? 'Git timed out.' : String(error.code ?? 'Git could not complete the operation.'));
				reject(new Error(detail));
			});
		});
	}

	async commonPath(repositoryPath: string): Promise<string> {
		const output = await this.run(repositoryPath, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
		return realpath(output.trimEnd());
	}

	async filterOverrides(workspacePath: string): Promise<Record<string, string>> {
		const keys = await this.run(workspacePath, ['config', '--null', '--name-only', '--get-regexp', '^filter\\..*\\.(clean|smudge|process|required)$'], 1);
		return Object.fromEntries(keys.split('\0').filter(Boolean).map(key => [key, key.endsWith('.required') ? 'false' : '']));
	}
}

export class GitExperiments {
	declare readonly _serviceBrand: undefined;
	private readonly git = new ExperimentGit();
	private pending: Promise<unknown> = Promise.resolve();
	private readonly root: string;

	constructor(root: string) {
		this.root = root;
	}

	private get historyPath(): string { return join(this.root, 'history'); }
	private get workspacesPath(): string { return join(this.root, 'worktrees'); }

	private enqueue<T>(operation: () => Promise<T>): Promise<T> {
		const result = this.pending.then(operation);
		this.pending = result.catch(() => undefined);
		return result;
	}

	async whenIdle(): Promise<void> {
		await this.pending;
	}

	private async prepare(): Promise<void> {
		if (!isLocalPath(this.root)) {
			throw new Error('LAB needs a local application data directory.');
		}
		for (const directory of [this.root, this.historyPath, this.workspacesPath]) {
			await mkdir(directory, { recursive: true, mode: 0o700 });
			if (!(await lstat(directory)).isDirectory() || relative(directory, await realpath(directory))) {
				throw new Error('The LAB data directory must be a regular local directory.');
			}
		}
	}

	private recordPath(id: string): string {
		if (typeof id !== 'string' || !experimentId.test(id)) {
			throw new Error('Invalid experiment ID.');
		}
		return join(this.historyPath, `${id}.json`);
	}

	private async read(id: string): Promise<StoredExperiment> {
		const file = this.recordPath(id);
		if (!(await lstat(file)).isFile()) {
			throw new Error('The LAB history record must be a regular file.');
		}
		const item = JSON.parse(await readFile(file, 'utf8')) as StoredExperiment;
		if (item?.schemaVersion !== 1 || item.id !== id || item.workspacePath !== join(this.workspacesPath, id)
			|| !isLocalPath(item.baseline?.repositoryPath) || !isLocalPath(item.gitCommonPath)
			|| !commitId.test(item.baseline?.commit) || !['creating', 'ready', 'failed', 'removing', 'removed'].includes(item.state)) {
			throw new Error('Invalid or unsupported LAB history record.');
		}
		return item;
	}

	private async save(item: StoredExperiment): Promise<void> {
		const destination = this.recordPath(item.id);
		const temporary = `${destination}.${randomUUID()}.tmp`;
		await writeFile(temporary, `${JSON.stringify(item, undefined, '\t')}\n`, { flag: 'wx', mode: 0o600, flush: true });
		try {
			await rename(temporary, destination);
		} catch (error) {
			await unlink(temporary).catch(() => undefined);
			throw error;
		}
	}

	list(): Promise<readonly IExperiment[]> {
		return this.enqueue(async () => {
			await this.prepare();
			const files = await readdir(this.historyPath);
			const items: StoredExperiment[] = [];
			for (const file of files) {
				const id = file.slice(0, -5);
				if (file.endsWith('.json') && experimentId.test(id)) {
					items.push(await this.read(id));
				}
			}
			return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
		});
	}

	create(request: ICreateExperimentRequest): Promise<IExperiment> {
		return this.enqueue(async () => {
			if (!isLocalPath(request?.repositoryPath)) {
				throw new Error('Select a local Git working directory.');
			}
			const name = typeof request.name === 'string' ? request.name.trim() : '';
			if (!name || name.length > 100 || !Array.isArray(request.acceptance) || request.acceptance.length > 20
				|| request.acceptance.some(item => typeof item !== 'string' || !item.trim() || item.length > 500)) {
				throw new Error('Enter a name of up to 100 characters and up to 20 acceptance conditions of 500 characters each.');
			}
			await this.prepare();
			const selected = await realpath(request.repositoryPath);
			if (!isLocalPath(selected)) {
				throw new Error('Select a local Git working directory.');
			}
			const repositoryPath = await realpath((await this.git.run(selected, ['rev-parse', '--show-toplevel'])).trimEnd());
			const gitCommonPath = await this.git.commonPath(repositoryPath);
			if (!isLocalPath(repositoryPath) || !isLocalPath(gitCommonPath) || within(this.root, repositoryPath) || within(repositoryPath, this.root)) {
				throw new Error('The source repository and the LAB data directory must be separate.');
			}
			const gitVersion = (await this.git.run(undefined, ['--version'])).trimEnd();
			const sourceRef = (await this.git.run(repositoryPath, ['symbolic-ref', '--quiet', 'HEAD'], 1)).trimEnd() || null;
			const commit = (await this.git.run(repositoryPath, ['rev-parse', '--verify', 'HEAD^{commit}'])).trimEnd();
			if (!commitId.test(commit)) {
				throw new Error('The repository needs a valid commit before creating an experiment.');
			}
			const id = randomUUID();
			const now = new Date().toISOString();
			const workspacePath = join(this.workspacesPath, id);
			const pending: StoredExperiment = {
				schemaVersion: 1, id, name, state: 'creating', workspacePath, gitCommonPath,
				baseline: { repositoryPath, commit, sourceRef, capturedAt: now },
				environment: { platform: process.platform, arch: process.arch, gitVersion },
				acceptance: request.acceptance.map(description => ({ id: randomUUID(), description: description.trim() })),
				createdAt: now, updatedAt: now,
			};
			await this.save(pending);
			try {
				await this.git.run(repositoryPath, ['worktree', 'add', '--detach', '--no-checkout', '--', workspacePath, commit]);
				await this.checkWorkspace(pending);
				const entries = await readdir(workspacePath);
				if (entries.length !== 1 || entries[0] !== '.git') {
					throw new Error('The new worktree contains unexpected files.');
				}
				const filters = await this.git.filterOverrides(workspacePath);
				await this.git.run(workspacePath, ['read-tree', '--reset', '-u', commit], undefined, filters);
				const ready: StoredExperiment = { ...pending, state: 'ready', updatedAt: new Date().toISOString() };
				await this.save(ready);
				return ready;
			} catch (error) {
				const failure = (error as Error).message;
				await this.save({ ...pending, state: 'failed', failure, updatedAt: new Date().toISOString() });
				throw error;
			}
		});
	}

	private async checkWorkspace(item: StoredExperiment): Promise<void> {
		const marker = join(item.workspacePath, '.git');
		if (!(await lstat(item.workspacePath)).isDirectory()
			|| relative(item.workspacePath, await realpath(item.workspacePath))
			|| !(await lstat(marker)).isFile()
			|| relative(item.gitCommonPath, await this.git.commonPath(item.workspacePath))) {
			throw new Error('The experiment worktree no longer matches its recorded location or repository.');
		}
		const adminPath = (await this.git.run(item.workspacePath, ['rev-parse', '--absolute-git-dir'])).trimEnd();
		const top = (await this.git.run(item.workspacePath, ['rev-parse', '--show-toplevel'])).trimEnd();
		const backLink = (await readFile(join(adminPath, 'gitdir'), 'utf8')).trimEnd();
		if (relative(item.workspacePath, top) || relative(marker, resolve(adminPath, backLink))) {
			throw new Error('The Git worktree registration points to a different path.');
		}
	}

	resolveWorkspace(id: string): Promise<string> {
		return this.enqueue(async () => {
			await this.prepare();
			const item = await this.read(id);
			if (item.state !== 'ready') {
				throw new Error('This experiment does not have a ready workspace.');
			}
			await this.checkWorkspace(item);
			return item.workspacePath;
		});
	}

	removeWorkspace(id: string): Promise<void> {
		return this.enqueue(async () => {
			await this.prepare();
			const item = await this.read(id);
			if (item.state === 'removed') {
				return;
			}
			const { repositoryPath, commit } = item.baseline;
			if (relative(repositoryPath, await realpath(repositoryPath))
				|| relative(item.gitCommonPath, await this.git.commonPath(repositoryPath))) {
				throw new Error('The source repository no longer matches its recorded location.');
			}
			const worktrees = await this.git.run(repositoryPath, ['worktree', 'list', '--porcelain', '-z']);
			const registered = worktrees.split('\0').some(entry => entry.startsWith('worktree ') && !relative(item.workspacePath, entry.slice(9)));
			if (!registered && !await statIfPresent(item.workspacePath)) {
				await this.save({ ...item, state: 'removed', failure: undefined, updatedAt: new Date().toISOString() });
				return;
			}
			if (!registered) {
				throw new Error('This path is no longer registered as a worktree. Its files were kept.');
			}
			await this.checkWorkspace(item);
			const head = (await this.git.run(item.workspacePath, ['rev-parse', '--verify', 'HEAD'])).trimEnd();
			const branch = await this.git.run(item.workspacePath, ['symbolic-ref', '--quiet', 'HEAD'], 1);
			const reflog = await this.git.run(item.workspacePath, ['reflog', 'show', '--format=%H', '-z', 'HEAD']);
			const flags = await this.git.run(item.workspacePath, ['ls-files', '-v', '-z']);
			const filters = await this.git.filterOverrides(item.workspacePath);
			const status = await this.git.run(item.workspacePath, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignored=matching', '--ignore-submodules=none'], undefined, filters);
			if (head !== commit || branch || reflog.split('\0').some(entry => entry && entry !== commit) || /(?:^|\0)[Sa-z] /.test(flags) || status) {
				throw new Error('The worktree has changes, ignored files, index flags, a branch or other commits in its history. Its files were kept.');
			}
			const sourceFilters = await this.git.filterOverrides(repositoryPath);
			const removing: StoredExperiment = { ...item, state: 'removing', updatedAt: new Date().toISOString() };
			await this.save(removing);
			try {
				await this.git.run(repositoryPath, ['worktree', 'remove', '--', item.workspacePath], undefined, { ...sourceFilters, ...filters });
			} catch (error) {
				await this.save({ ...removing, failure: (error as Error).message });
				throw error;
			}
			await this.save({ ...item, state: 'removed', failure: undefined, updatedAt: new Date().toISOString() });
		});
	}
}
