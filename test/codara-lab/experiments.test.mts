/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Codara contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { GitExperiments } from '../../out/vs/platform/codaraLab/node/gitExperiments.js';

function git(repo: string, ...args: string[]): string {
	return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', windowsHide: true }).trimEnd();
}

async function fixture(t: TestContext) {
	const temp = await realpath(tmpdir());
	const root = await mkdtemp(join(temp, 'codara-lab-test-'));
	t.after(async () => {
		assert.equal(dirname(await realpath(root)), temp);
		await rm(root, { recursive: true, force: true });
	});
	const repo = join(root, '源码 repository');
	const data = join(root, 'LAB data');
	await mkdir(repo);
	git(repo, 'init', '--quiet', '--initial-branch=main');
	git(repo, 'config', 'user.name', 'Codara Test');
	git(repo, 'config', 'user.email', 'test@example.invalid');
	git(repo, 'config', 'core.autocrlf', 'false');
	await writeFile(join(repo, 'source.txt'), 'baseline\n');
	await writeFile(join(repo, '.gitignore'), 'cache/\n');
	git(repo, 'add', '.');
	git(repo, 'commit', '--quiet', '-m', 'baseline');
	return { repo, data, root, service: new GitExperiments(data), commit: git(repo, 'rev-parse', 'HEAD') };
}

test('creates two independent worktrees and restores history from disk', async t => {
	const { repo, data, service, commit } = await fixture(t);
	await writeFile(join(repo, 'source.txt'), 'source changes\n');
	git(repo, 'add', 'source.txt');
	await writeFile(join(repo, 'untracked.txt'), 'source only');
	const sourceStatus = git(repo, 'status', '--porcelain');
	const [first, second] = await Promise.all([
		service.create({ name: '策略甲', repositoryPath: repo, acceptance: ['Tests pass'] }),
		service.create({ name: '策略乙', repositoryPath: repo, acceptance: [] }),
	]);
	assert.notEqual(first.id, second.id);
	assert.equal(first.baseline.commit, commit);
	assert.equal(first.baseline.sourceRef, 'refs/heads/main');
	assert.match(first.environment.gitVersion, /^git version /);
	assert.equal(first.acceptance[0].description, 'Tests pass');
	assert.equal(git(first.workspacePath, 'branch', '--show-current'), '');
	assert.equal(await readFile(join(first.workspacePath, 'source.txt'), 'utf8'), 'baseline\n');
	await assert.rejects(readFile(join(first.workspacePath, 'untracked.txt')), { code: 'ENOENT' });
	await writeFile(join(first.workspacePath, 'source.txt'), 'experiment only\n');
	assert.equal(await readFile(join(second.workspacePath, 'source.txt'), 'utf8'), 'baseline\n');
	assert.equal(await readFile(join(repo, 'source.txt'), 'utf8'), 'source changes\n');
	assert.equal(git(repo, 'status', '--porcelain'), sourceStatus);
	const reopened = new GitExperiments(data);
	assert.deepEqual(new Set((await reopened.list()).map(record => record.id)), new Set([first.id, second.id]));
	assert.equal(await reopened.resolveWorkspace(second.id), second.workspacePath);
	await reopened.removeWorkspace(second.id);
	await reopened.removeWorkspace(second.id);
	assert.equal((await reopened.list()).find(item => item.id === second.id)?.state, 'removed');
	await assert.rejects(readFile(join(second.workspacePath, '.git')), { code: 'ENOENT' });
	await assert.rejects(reopened.resolveWorkspace(second.id), /ready workspace/);
	assert.equal(git(repo, 'rev-parse', 'HEAD'), commit);
	assert.equal(git(repo, 'for-each-ref', '--format=%(refname)', 'refs/heads'), 'refs/heads/main');
});

test('preserves ignored files, hidden changes, new commits and branch checkouts', async t => {
	const { repo, service } = await fixture(t);
	const item = await service.create({ name: 'Cleanup checks', repositoryPath: repo, acceptance: [] });
	await mkdir(join(item.workspacePath, 'cache'));
	const ignored = join(item.workspacePath, 'cache', 'artifact.txt');
	await writeFile(ignored, 'keep');
	await assert.rejects(service.removeWorkspace(item.id), /files were kept/);
	assert.equal(await readFile(ignored, 'utf8'), 'keep');
	await rm(ignored);
	await writeFile(join(item.workspacePath, 'fresh.txt'), 'untracked');
	await assert.rejects(service.removeWorkspace(item.id), /files were kept/);
	await rm(join(item.workspacePath, 'fresh.txt'));
	git(item.workspacePath, 'update-index', '--assume-unchanged', 'source.txt');
	await writeFile(join(item.workspacePath, 'source.txt'), 'hidden');
	await assert.rejects(service.removeWorkspace(item.id), /index flags/);
	assert.equal(await readFile(join(item.workspacePath, 'source.txt'), 'utf8'), 'hidden');
	git(item.workspacePath, 'update-index', '--no-assume-unchanged', 'source.txt');
	git(item.workspacePath, 'add', '.');
	await assert.rejects(service.removeWorkspace(item.id), /files were kept/);
	git(item.workspacePath, 'commit', '--quiet', '-m', 'new experiment commit');
	await assert.rejects(service.removeWorkspace(item.id), /other commits/);
	assert.notEqual(git(item.workspacePath, 'rev-parse', 'HEAD'), item.baseline.commit);
	git(item.workspacePath, 'reset', '--hard', item.baseline.commit);
	await assert.rejects(service.removeWorkspace(item.id), /other commits/);
	git(item.workspacePath, 'switch', '--quiet', '-c', 'keep-experiment', item.baseline.commit);
	await assert.rejects(service.removeWorkspace(item.id), /a branch/);
	assert.equal((await service.list())[0].state, 'ready');
});

test('rejects a worktree registration swapped with another experiment', async t => {
	const { repo, root, service } = await fixture(t);
	const first = await service.create({ name: 'First', repositoryPath: repo, acceptance: [] });
	const second = await service.create({ name: 'Second', repositoryPath: repo, acceptance: [] });
	const marker = join(first.workspacePath, '.git');
	const backup = join(root, 'saved-marker');
	await rename(marker, backup);
	await writeFile(marker, await readFile(join(second.workspacePath, '.git')));
	await assert.rejects(service.resolveWorkspace(first.id), /registration/);
	await assert.rejects(service.removeWorkspace(first.id), /registration/);
	assert.equal(await readFile(join(first.workspacePath, 'source.txt'), 'utf8'), 'baseline\n');
	await rename(backup, marker);
	await service.removeWorkspace(first.id);
	await service.removeWorkspace(second.id);
});

test('does not invoke source hooks or configured smudge filters during checkout', async t => {
	const { repo, root, service } = await fixture(t);
	await writeFile(join(repo, '.gitattributes'), 'source.txt filter=guard\n');
	git(repo, 'add', '.gitattributes');
	git(repo, 'commit', '--quiet', '-m', 'attribute');
	const hooks = join(root, 'git-hooks');
	await mkdir(hooks);
	await writeFile(join(hooks, 'post-checkout'), '#!/bin/sh\nexit 42\n', { mode: 0o755 });
	git(repo, 'config', 'core.hooksPath', hooks);
	git(repo, 'config', 'filter.guard.smudge', 'exit 42');
	git(repo, 'config', 'filter.guard.required', 'true');
	const item = await service.create({ name: 'Filtered repository', repositoryPath: repo, acceptance: [] });
	assert.equal(await readFile(join(item.workspacePath, 'source.txt'), 'utf8'), 'baseline\n');
	await service.removeWorkspace(item.id);
});

test('rejects invalid inputs and resumes an interrupted clean removal', async t => {
	const { repo, root, data, service } = await fixture(t);
	await assert.rejects(service.create({ name: 'Unrelated', repositoryPath: root, acceptance: [] }), /git repository/i);
	await assert.rejects(service.create({ name: '', repositoryPath: repo, acceptance: [] }), /name/);
	assert.deepEqual(await service.list(), []);
	const previous = await service.create({ name: 'Completed', repositoryPath: repo, acceptance: [] });
	const record = join(data, 'history', `${previous.id}.json`);
	const pending = JSON.parse(await readFile(record, 'utf8'));
	await writeFile(record, JSON.stringify({ ...pending, state: 'removing' }));
	git(repo, 'worktree', 'remove', previous.workspacePath);
	const reopened = new GitExperiments(data);
	assert.equal((await reopened.list())[0].state, 'removing');
	await reopened.removeWorkspace(previous.id);
	assert.equal((await reopened.list())[0].state, 'removed');
});
