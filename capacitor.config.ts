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
	android: {
		adjustMarginsForEdgeToEdge: 'auto',
	},
	// server: {
	// 	cleartext: true, // Allows HTTP (insecure) requests in Android
	// },
	// android: {
	// 	allowMixedContent: true, // Allows HTTP (insecure) requests in Android when the main URL Scheme is set to HTTPS
	// },
};

export default config;
