// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	env: 'Staging',
	production: true,
	serviceWorker: true,

	// URL
	appURL: 'https://sansaprodcasaweb010.z1.web.core.windows.net',
	baseUrl: 'https://san-wa-prod-casa-api-010.azurewebsites.net/prod',
	azureDirectImageURL: 'https://sansaprodcasaweb010.blob.core.windows.net',

	// logger configuration
	loggerUrl: 'https://san-wa-prod-logging-api-010.azurewebsites.net/prod/logging',
	loggerLevel: loggerLevels.TRACE,

	// Push notification Public token (Generated on API side)
VAPID_PUBLIC_KEY: 'BHmcuLldWVaaud2lQHOJy0QU7eiCSfR198SdMVxsgZP2NB5wOm0gbv0YUVlLaa1v_uRUgtsLo-Bh7sUqP1Cbh0M',
	// update check interval
	updateCheckInterval: 0.5 * 60 * 60 * 1000, // 30 minute = 0.5*60*60*1000
};
