// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	env: 'Staging',
	production: true,
	serviceWorker: true,

	// URL
	baseUrl: 'https://san-wa-dev-casa-api-001.azurewebsites.net/dev',
	azureDirectImageURL: 'https://sansadevcasaweb001.blob.core.windows.net',

	// logger configuration
	loggerUrl: 'https://san-wa-dev-logging-api-001.azurewebsites.net/dev/logging',
	loggerLevel: loggerLevels.TRACE,

	// Paygate Config
	paygateId: '10011072130',
	paygateSecret: 'secret',

	// Push notification Public token (Generated on API side)
	VAPID_PUBLIC_KEY: 'BHmcuLldWVaaud2lQHOJy0QU7eiCSfR198SdMVxsgZP2NB5wOm0gbv0YUVlLaa1v_uRUgtsLo-Bh7sUqP1Cbh0M',

	// update check interval
	updateCheckInterval: 0.5 * 60 * 60 * 1000, // 30 minute = 0.5*60*60*1000
};
