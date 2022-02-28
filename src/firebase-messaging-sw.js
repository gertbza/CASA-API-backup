// Notification click event listener
self.addEventListener('notificationclick', async (event) => {
	// Close the notification popout
	event.notification.close();
	// Get all the Window clients
	event.waitUntil(
		clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clientWindows) => {
			// If a Window tab is already open then focus to that page;
			if (clientWindows.length > 0) {
				// clientWindows[0].navigate(event.notification.data.FCM_MSG.data.url); // it wasn't possible to make the page navigate to the page because the page is owned buy another service worker
				clientWindows[0].focus();
			}
			// if app is closed open now window
			else if (event?.notification?.data?.FCM_MSG?.data?.url) {
				clients.openWindow(event.notification.data.FCM_MSG.data.url);
			} else {
				// clients.openWindow('https://sambra-app.co.za/');
			}
		})
	);
});

//  firebase V8 code
importScripts('https://www.gstatic.com/firebasejs/9.6.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.6.2/firebase-messaging-compat.js');

firebase.initializeApp({
	apiKey: 'AIzaSyAP1zFE2ip5vtgvK7TVlp6W_gs2rBRVuyo',
	authDomain: 'sm-za-vk-mobile-dev.firebaseapp.com',
	projectId: 'sm-za-vk-mobile-dev',
	storageBucket: 'sm-za-vk-mobile-dev.appspot.com',
	messagingSenderId: '311320119340',
	appId: '1:311320119340:web:06caaa471a70344728e989',
	measurementId: 'G-RVK11FMW70',
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

// firebase V9 code

// the version in the URLs below must match the version of firebase in the package.json file
// import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.6.2/firebase-app.js';
// import { getMessaging, onBackgroundMessage } from 'https://www.gstatic.com/firebasejs/9.6.2/firebase-messaging-sw.js';

// const firebaseApp = initializeApp({
// 	apiKey: 'AIzaSyAiEfihfu3qrKar4xViibgQTePTxO4G15I',
// 	authDomain: 'sm-za-qc-mobile-dev.firebaseapp.com',
// 	projectId: 'sm-za-qc-mobile-dev',
// 	storageBucket: 'sm-za-qc-mobile-dev.appspot.com',
// 	messagingSenderId: '910135287478',
// 	appId: '1:910135287478:web:83b69edec1ec9988ac1017',
// 	measurementId: 'G-521E3470SH',
// });

// const messaging = getMessaging(firebaseApp);

// onBackgroundMessage(messaging, (payload) => {
// 	console.log('Received background message', payload);
// 	// Customize notification here
// 	// const notificationTitle = 'Background Message Title';
// 	// const notificationOptions = {
// 	// 	body: 'Background Message body.',
// 	// 	icon: '/assets/icons/logo-192x192.png',
// 	// 	data: {url:payload.data.url},

// 	// };
// 	// self.registration.showNotification(notificationTitle, notificationOptions);
// });
