/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Codara contributors. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { createDecorator } from '../../instantiation/common/instantiation.js';
import { ICreateExperimentRequest, IExperiment } from './experimentTypes.js';

export const experimentChannelName = 'codaraLabExperiments';
export const IExperimentService = createDecorator<IExperimentService>(experimentChannelName);

export interface IExperimentService {
	readonly _serviceBrand: undefined;
	list(): Promise<readonly IExperiment[]>;
	create(request: ICreateExperimentRequest): Promise<IExperiment>;
	removeWorkspace(id: string): Promise<void>;
	resolveWorkspace(id: string): Promise<string>;
}
