import { PopupHelper } from '@utils/popup-helper';
import { SwPush } from '@angular/service-worker';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Messaging, getToken, onMessage } from '@angular/fire/messaging';
import { environment } from 'environments/environment';

import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { share, tap } from 'rxjs/operators';

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	showRequest = false;

	constructor(
		private messaging: Messaging,
		private logger: LoggerService,
		private globalsService: GlobalsService,
		private swPush: SwPush,
		private HttpClient: HttpClient,
		private popupHelper: PopupHelper
	) {}

	async init() {
		let token = '';

		if ('serviceWorker' in navigator) {
			// request permissions
			Notification.requestPermission();
			//use firebase messaging service worker.  (this method allows for editing of the push notification)
			let serviceWorkerRegistration = await navigator.serviceWorker.register('firebase-messaging-sw.js', {
				scope: 'firebase-sw',
			});

			// update the service worker file
			await serviceWorkerRegistration.update();

			// this will get the FCM token for sending push notifications. the service worker registered earlier is also specified here
			await getToken(this.messaging, { serviceWorkerRegistration: serviceWorkerRegistration })
				.then((currentToken) => {
					if (currentToken) {
						// Send the token to your server and update the UI if necessary
						console.log('Generated registration token: ', currentToken);
						// post token to server
						token = currentToken;
						this.postPushNotificationToken(currentToken);
					} else {
						// Show permission request UI
						this.logger.log('No registration token available.');
						// ...
					}
				})
				.catch((err) => {
					this.logger.log('An error occurred while retrieving token. ', err);
					// ...
				});

			// for receiving messages when app is open
			onMessage(this.messaging, (payload) => {
				this.logger.log('Received foreground message', payload);
				this.popupHelper.showAlert(payload.notification.title, payload.notification.body);
			});
			// //use the pwa service worker  (this doesn't allow for any editing of the message in the background(app closed)). i think this can be left here as in the future it might be possible to use the ngsw worker
			// const serviceWorkerRegistration = await navigator.serviceWorker.getRegistration();
			// getToken(this.messaging, { serviceWorkerRegistration: serviceWorkerRegistration })
			// 	.then((currentToken) => {
			// 		if (currentToken) {
			// 			// Send the token to your server and update the UI if necessary
			// 			console.log('Generated registration token.', currentToken);
			// 			// ...
			// 		} else {
			// 			// Show permission request UI
			// 			console.log('No registration token available.');
			// 			// ...
			// 		}
			// 	})
			// 	.catch((err) => {
			// 		console.log('An error occurred while retrieving token. ', err);
			// 		// ...
			// 	});
			// this.swPush.messages.subscribe((message: any) => {
			// 	console.log('test', message);
			// 	this.popupHelper.showAlert(message.notification.title, message.notification.body);
			// });
			// this.swPush.notificationClicks.subscribe((arg) => {
			// 	console.log('notification click', arg);
			// 	// window.focus();
			// 	// window.open('https://google.com');
			// });
		}
		return token;
	}

	postPushNotificationToken(Token) {
		try {
			const sendUrl = this.globalsService.baseUrl + '/dyn/messages/pwa-push-token';
			const sendData = {
				pwaPushToken: Token,
			};
			let result: any = this.HttpClient.post(sendUrl, sendData, {
				headers: {
					'Content-Type': 'application/json',
					'x-access-token': this.globalsService.configData.tokenKey,
				},
			}).toPromise();
		} catch (error) {
			this.logger.debug('failed to upload push notification token', error);
		}
	}
}
