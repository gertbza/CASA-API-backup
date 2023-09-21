import { PopupHelper } from '@utils/popup-helper';
import { SwPush } from '@angular/service-worker';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { environment } from 'environments/environment';

import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { BehaviorSubject, lastValueFrom } from 'rxjs';
import { Capacitor } from '@capacitor/core';

import { PushNotifications, Token, ActionPerformed, PushNotificationSchema } from '@capacitor/push-notifications';

interface postPushNotificationData {
	endpoint?: string;
	expirationTime?: number;
	p256dh?: string;
	auth?: string;
	token?: string;
}

interface swPushNotificationReceivedPayload {
	notification: {
		title: string;
		body: string;
		icon: string;
		badge: string;
		data: {
			onActionClick: {
				default: {
					operation: string;
					url: string;
				};
			};
		};
	};
}

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	registeredForPushNotifications: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

	constructor(
		private logger: LoggerService,
		private globalsService: GlobalsService,
		private swPush: SwPush,
		private httpClient: HttpClient,
		private popupHelper: PopupHelper
	) {}

	pushNotificationInAppNotificationsSetup() {
		this.logger.info('Push notification in app notification setup.');
		if (Capacitor.isNativePlatform()) {
			PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
				this.logger.info('Push notification received: ', notification);
				this.showNewMessageNotification(notification.body);
			});

			PushNotifications.addListener('pushNotificationActionPerformed', (notification: ActionPerformed) => {
				this.logger.info('Push notification action performed', notification.actionId, notification.inputValue);
			});
		} else if (this.swPush.isEnabled) {
			this.swPush.messages.subscribe((notification: swPushNotificationReceivedPayload) => {
				this.logger.info('Push notification information', notification);
				this.showNewMessageNotification(notification.notification.body);
			});

			this.swPush.notificationClicks.subscribe((notification) => {
				this.logger.info('Push notification information on notification click', notification);
			});
		}
	}

	async setupNativePushNotificationsListeners() {
		if (Capacitor.isNativePlatform()) {
			this.logger.info('Push notification listeners for native setup.');

			// On success, we should be able to receive notifications
			PushNotifications.addListener('registration', async (token: Token) => {
				this.logger.info('Push notification native registration success', token);
				this.registeredForPushNotifications.next(true);
				// TODO remove this
				this.popupHelper.showToast('Native registration success', 'success');

				const pushSubscriptionTemp: postPushNotificationData = {
					token: token.value,
				};
				let result = await this.postPushNotificationInfoForAllDevices(pushSubscriptionTemp);

				// alert('Push registration success, token: ' + token.value);
			});

			// Some issue with our setup and push will not work
			PushNotifications.addListener('registrationError', (error: any) => {
				this.logger.error('Push notification native registrationError', error);
				// TODO remove this
				this.popupHelper.showToast('Native registration failed', 'danger');

				// if (error.message.search('permission denied')) {
				// 	this.pushNotificationsPermissionErrorMessage();
				// }
			});
		}
	}

	async registerDeviceForPushNotification(enableToast: boolean = false) {
		try {
			// check if platform is native
			if (Capacitor.isNativePlatform()) {
				// if platform is native then register for push notifications
				let permStatus = await PushNotifications.checkPermissions();

				if (permStatus.receive === 'prompt') {
					permStatus = await PushNotifications.requestPermissions();
				}

				if (permStatus.receive !== 'granted') {
					throw new Error('User denied permissions!');
				}

				await PushNotifications.register();
			}
			// check if platform is web and has service worker
			else if (
				this.swPush.isEnabled &&
				((Capacitor.getPlatform() === 'ios' && this.globalsService.configData.isPwaInstalled) ||
					Capacitor.getPlatform() != 'ios')
			) {
				// get web app push notifications endpoint
				let pushNotifyData = await this.getPushNotificationEndpointWeb();

				const pushSubscriptionTemp = {
					endpoint: pushNotifyData?.endpoint,
					expirationTime: pushNotifyData?.expirationTime,
					p256dh: pushNotifyData?.keys?.p256dh,
					auth: pushNotifyData?.keys?.auth,
				};
				let result = await this.postPushNotificationInfoForAllDevices(pushSubscriptionTemp);
				this.registeredForPushNotifications.next(true);
				if (result && enableToast) {
					this.popupHelper.showToast('App successfully registered for push notifications', 'success');
				}
			} else {
				throw new Error('Device does not support push notifications.');
			}
		} catch (error) {
			this.logger.error(
				'notifications service - postPushNotificationToken - failed to upload push notification token',
				error
			);
			if (enableToast) {
				this.popupHelper.showToast('Failed to register App for push notifications', 'danger');
			}
		}
	}

	async getPushNotificationEndpointWeb(): Promise<PushSubscriptionJSON> {
		try {
			let result = await this.swPush.requestSubscription({ serverPublicKey: environment.VAPID_PUBLIC_KEY });
			let pushNotifyData = result.toJSON();
			if (pushNotifyData?.endpoint) {
				return result.toJSON();
			} else {
				throw new Error('Could not get endpoint information for push notifications.');
			}
		} catch (error) {
			this.logger.error('Could not subscribe to notifications', error);

			if (error.message.search('permission denied')) {
				this.pushNotificationsPermissionErrorMessage();
			}
			throw error;
		}
	}

	pushNotificationsPermissionErrorMessage() {
		this.popupHelper.showError(
			`Notification permissions denied. <br>Please allow notification permissions in your browser settings for this webpage.<br><br>For more information please go to <a href="${
				location.origin + '/app/tabs/help'
			}" target="_blank" rel="noopener">FAQ section</a>.`
		);
	}

	async postPushNotificationInfoForAllDevices(data: postPushNotificationData) {
		try {
			const sendUrl = this.globalsService.baseUrl + '/dyn/register-device-push-notification';
			let result: any = await lastValueFrom(this.httpClient.post(sendUrl, data));
			return result;
		} catch (error) {
			this.logger.error(
				'notifications service - postPushNotificationInfoForAllDevices - failed to upload push notification info',
				error
			);
		}
	}

	async checkIfCurrentDeviceIsRegisteredForPushNotification() {
		try {
			// get app push notifications endpoint
			let endpoint = await this.getPushNotificationEndpointWeb();

			let sendUrl = new URL(this.globalsService.baseUrl + `/dyn/device-registered-for-push-notification`);
			sendUrl.searchParams.append('endpoint', endpoint.endpoint);

			let { result }: any = await lastValueFrom(this.httpClient.get(sendUrl.href));
			return result;
		} catch (error) {
			this.logger.error(
				'notifications service - checkIfCurrentDeviceIsRegisteredForPushNotification - Failed to check if device is registered for push notifications',
				error
			);
			this.popupHelper.showToast(
				'Failed to check if device is registered for push notifications. Please check permissions',
				'danger'
			);
			return null;
		}
	}

	async removeDevicesFromPushNotification(removeAllDevices: boolean = false) {
		try {
			// let sendUrl = this.globalsService.baseUrl + '/dyn/remove-device-push-notification';
			let sendUrl = new URL(this.globalsService.baseUrl + '/dyn/remove-device-push-notification');

			let endpoint: PushSubscriptionJSON = null;

			// remove all devices
			if (removeAllDevices) {
				sendUrl.searchParams.append('removeAllDevices', removeAllDevices.toString());
			}
			// remove specific device
			else {
				// get app push notifications endpoint
				endpoint = await this.getPushNotificationEndpointWeb();
				sendUrl.searchParams.append('endpoint', endpoint.endpoint);
			}

			let { result }: any = await lastValueFrom(this.httpClient.delete(sendUrl.href));

			this.popupHelper.showToast('App successfully removed device/s from push notifications', 'success');
			return true;
		} catch (error) {
			this.logger.error(
				'notifications service - removeDevicesFromPushNotification - Failed to remove device from push notifications',
				error
			);
			this.popupHelper.showToast('Failed to remove device from push notifications', 'danger');
		}
	}

	async testPushNotificationToAllUserDevices() {
		try {
			const sendUrl = this.globalsService.baseUrl + '/dyn/send-push-notification';
			let { result }: any = await lastValueFrom(this.httpClient.post(sendUrl, {}));
			this.popupHelper.showToast('Sent push notifications to all registered devices', 'success');
		} catch (error) {
			this.logger.error(
				'notifications service - testPushNotificationToAllUserDevices - Failed to send push notifications to devices',
				error
			);
			if (error.status === 404) {
				this.popupHelper.showToast('No devices are registered for push notifications.', 'warning');
			} else {
				this.popupHelper.showToast('Failed to send push notifications to devices', 'danger');
			}
		}
	}

	showNewMessageNotification(message: string) {
		// show toast notification with shortened message
		if (typeof message === 'string') {
			const truncatedMessage = message.length > 50 ? message.slice(0, 50) + '...' : message;
			this.popupHelper.showToast('New Message: ' + truncatedMessage, null, {
				position: 'top',
				duration: 3000,
			});
		}
	}
}
