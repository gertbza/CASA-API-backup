// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	env: 'Staging',
	production: true,
	serviceWorker: false,

	// URL
	appURL: 'https://sansadevcasaweb001.z1.web.core.windows.net',
	baseUrl: 'https://san-wa-dev-casa-api-001.azurewebsites.net/dev',
	azureDirectImageURL: 'https://sansadevcasaweb001.blob.core.windows.net',

	// logger configuration
	loggerUrl: 'https://san-wa-dev-logging-api-001.azurewebsites.net/dev/logging',
	loggerLevel: loggerLevels.TRACE,

	// Push notification Public token (Generated on API side)
	VAPID_PUBLIC_KEY: 'BFy_lmk-5b4x0IXzhrerH1L_qAvWu6k5VLZN8GXTfpxvooeGYNrcuHqwaY7ztd1fknZm1I8DZp5dV2ga2ZzKfsA',

	// update check interval
	updateCheckInterval: 0.5 * 60 * 60 * 1000, // 30 minute = 0.5*60*60*1000
};
