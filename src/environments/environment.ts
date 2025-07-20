// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { loggerLevels } from '@services/logger.service.d';
import { environment as environmentImported } from './environment.staging';

export const environment = {
	// import defaults
	...environmentImported,
	env: 'Staging',
	production: false,
	serviceWorker: false,

	// update check interval
	updateCheckInterval: 1 * 60 * 1000, // 1 minute = 1*60*1000
};
