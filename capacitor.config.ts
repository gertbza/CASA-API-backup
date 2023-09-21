import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
	appId: 'za.co.casaapp.mobile',
	appName: 'CASA',
	webDir: 'www',
	plugins: {
		PushNotifications: {
			presentationOptions: ['badge', 'sound', 'alert'],
		},
	},
};

export default config;
