// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
import { loggerLevels } from '@services/logger.service.d';
import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
	production: false,

	// PWA Push notifications
	firebaseConfig: {
		apiKey: 'AIzaSyAP1zFE2ip5vtgvK7TVlp6W_gs2rBRVuyo',
		authDomain: 'sm-za-vk-mobile-dev.firebaseapp.com',
		projectId: 'sm-za-vk-mobile-dev',
		storageBucket: 'sm-za-vk-mobile-dev.appspot.com',
		messagingSenderId: '311320119340',
		appId: '1:311320119340:web:06caaa471a70344728e989',
		measurementId: 'G-RVK11FMW70',
	},
	// Endpoint configuration
	// baseUrl: 'http://localhost:3000/dev',
	baseUrl: 'https://san-wa-dev-casa-api-001.azurewebsites.net/dev',
	baseFileURL: 'https://san-wa-dev-casa-api-001.azurewebsites.net/dev',
	stockApiUrl: 'https://casa-app.co.za/stockapi',
	azureDirectImageURL: 'https://sansadevcasablog001.blob.core.windows.net',

	// logger configuration
	loggerUrl: 'https://san-wa-dev-logging-api-001.azurewebsites.net/dev/logging',
	apiUrl: '', // Not required for debug environment
	loggerLevel: loggerLevels.TRACE,
	logLevel: NgxLoggerLevel.TRACE,
	serverLogLevel: NgxLoggerLevel.OFF,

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
