/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Codara contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

export interface ICodeBaseline {
	readonly repositoryPath: string;
	readonly commit: string;
	readonly sourceRef: string | null;
	readonly capturedAt: string;
}

export interface IAcceptanceCondition {
	readonly id: string;
	readonly description: string;
}

export type ExperimentState = 'creating' | 'ready' | 'failed' | 'removing' | 'removed';

export interface IExperiment {
	readonly schemaVersion: 1;
	readonly id: string;
	readonly name: string;
	readonly state: ExperimentState;
	readonly baseline: ICodeBaseline;
	readonly workspacePath: string;
	readonly environment: { readonly platform: string; readonly arch: string; readonly gitVersion: string };
	readonly acceptance: readonly IAcceptanceCondition[];
	readonly createdAt: string;
	readonly updatedAt: string;
	readonly failure?: string;
}

export interface ICreateExperimentRequest {
	readonly repositoryPath: string;
	readonly name: string;
	readonly acceptance: readonly string[];
}

export interface IExperimentTask {
	readonly id: string;
	readonly experimentId: string;
	readonly instruction: string;
	readonly acceptance: readonly IAcceptanceCondition[];
}

export interface IExperimentRun {
	readonly id: string;
	readonly taskId: string;
	readonly experimentId: string;
	readonly baseline: ICodeBaseline;
	readonly adapter: { readonly id: string; readonly version: string | null; readonly model: string | null };
	readonly workspacePath: string;
	readonly state: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
	readonly startedAt: string | null;
	readonly endedAt: string | null;
}

export interface IExperimentEvent {
	readonly runId: string;
	readonly sequence: number;
	readonly occurredAt: string;
	readonly kind: 'state' | 'message' | 'tool' | 'test';
	readonly summary: string;
}

export interface IExperimentResult {
	readonly runId: string;
	readonly acceptance: readonly {
		readonly conditionId: string;
		readonly status: 'passed' | 'failed' | 'not-run' | 'unavailable';
		readonly evidence: string | null;
	}[];
	readonly elapsedMs: number | null;
	readonly tokens: number | null;
	readonly cost: { readonly amount: number; readonly currency: string } | null;
}
