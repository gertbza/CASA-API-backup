import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'za.co.casaapp.mobile',
	appName: 'CASA',
	webDir: 'www',
	plugins: {
		PushNotifications: {
			presentationOptions: ['badge', 'sound', 'alert'],
		},
		// used to get angular httpClient working
		CapacitorHttp: {
			enabled: true,
		},
	},
	server: {},
};

export default config;
