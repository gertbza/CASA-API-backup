import { loggerLevels } from '@services/logger.service.d';

export const environment = {
	production: true,

	// Endpoint configuration

	// Localhost
	// baseUrl: 'http://localhost:8080/dev',
	
	// For deployemnt to DEVELOP ENVIRONMENT
	baseUrl: 'https://san-wa-dev-casa-api-001.azurewebsites.net/dev',
	azureDirectImageURL: 'https://sansadevcasaweb001.blob.core.windows.net',

	// For deployment to PRODUCTION ENVIRONMENT
	// baseUrl: 'https://san-wa-prod-casa-api-001.azurewebsites.net/prod',
	// azureDirectImageURL: 'https://sansaprodcasaweb001.blob.core.windows.net',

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
	updateCheckInterval: 60000, // 1 minute = 1*60*1000		// TODO - Change back when going to production
	// updateCheckInterval: 86400000, // 1 day = 24*60*60*1000
};
