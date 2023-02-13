// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	production: false,

	// LOCALHOST
	// baseUrl: 'http://localhost:8080/dev',

	// DEVELOPMENT
	baseUrl: 'https://san-wa-dev-casa-api-001.azurewebsites.net/dev',
	azureDirectImageURL: 'https://sansadevcasaweb001.blob.core.windows.net',

	// Push notification Public token
	VAPID_PUBLIC_KEY: 'BHmcuLldWVaaud2lQHOJy0QU7eiCSfR198SdMVxsgZP2NB5wOm0gbv0YUVlLaa1v_uRUgtsLo-Bh7sUqP1Cbh0M',

	// logger configuration
	loggerUrl: 'https://san-wa-dev-logging-api-001.azurewebsites.net/dev/logging',
	loggerLevel: loggerLevels.TRACE,

	// Paygate configuration - TEST SITE
	// paygateId: '10011072130',
	// paygateSecret: 'secret',
	
	// Paygate configuration - LIVE SITE
	paygateId: '1047823100016',
	paygateSecret: 'ngvbmyF1LACP',


	// update check interval
	updateCheckInterval: 30000, // 0.5 minute = 0.5*60*1000
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
