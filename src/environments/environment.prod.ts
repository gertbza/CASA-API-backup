// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	env: 'Production',
	production: true,
	serviceWorker: true,

	// URL
	baseUrl: 'https://san-wa-prod-casa-api-001.azurewebsites.net/prod',
	azureDirectImageURL: 'https://sansaprodcasaweb001.blob.core.windows.net',

	// logger configuration
	loggerUrl: 'https://san-wa-dev-logging-api-001.azurewebsites.net/dev/logging',
	loggerLevel: loggerLevels.OFF,

	// Paygate Config
	paygateId: '1047823100016',
	paygateSecret: 'ngvbmyF1LACP',

	// Push notification Public token (Generated on API side)
	VAPID_PUBLIC_KEY: 'BHmcuLldWVaaud2lQHOJy0QU7eiCSfR198SdMVxsgZP2NB5wOm0gbv0YUVlLaa1v_uRUgtsLo-Bh7sUqP1Cbh0M',

	// update check interval
	updateCheckInterval: 2 * 60 * 60 * 1000, // 2 hours = 2*60*60*1000
};
