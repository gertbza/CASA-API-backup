// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	env: 'Local',
	production: false,
	serviceWorker: false,

	// URL
	appURL: 'http://localhost:8100',
	baseUrl: 'http://localhost:8080/dev',
	azureDirectImageURL: 'https://sansaprodcasaweb010.blob.core.windows.net',

	// logger configuration
	loggerUrl: 'https://san-wa-dev-logging-api-010.azurewebsites.net/dev/logging',
	loggerLevel: loggerLevels.TRACE,

	// Push notification Public token (Generated on API side)
	VAPID_PUBLIC_KEY: 'BFy_lmk-5b4x0IXzhrerH1L_qAvWu6k5VLZN8GXTfpxvooeGYNrcuHqwaY7ztd1fknZm1I8DZp5dV2ga2ZzKfsA',

	// update check interval
	updateCheckInterval: 1 * 60 * 1000, // 1 minute = 1*60*1000
};
