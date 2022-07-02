import { NgxLoggerLevel } from 'ngx-logger';
import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	production: true,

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
	updateCheckInterval: 60000, // 1 minute = 1*60*1000		// TODO - Change back when going to production
	// updateCheckInterval: 86400000, // 1 day = 24*60*60*1000
};
