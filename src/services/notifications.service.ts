import { PopupHelper } from '@utils/popup-helper';
import { SwPush } from '@angular/service-worker';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { environment } from 'environments/environment';

import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { Capacitor } from '@capacitor/core';

@Injectable({
	providedIn: 'root',
})
export class NotificationsService {
	showRequest = false;

	constructor(
		private logger: LoggerService,
		private globalsService: GlobalsService,
		private swPush: SwPush,
		private httpClient: HttpClient,
		private popupHelper: PopupHelper
	) {}

	pushNotificationSetup() {
		if (this.swPush.isEnabled && !Capacitor.isNativePlatform()) {
			this.swPush.messages.subscribe((message: any) => {
				this.logger.info('Push notification information', message);
			});
			this.swPush.notificationClicks.subscribe((message) => {
				this.logger.info('Push notification information on notification click', message);
			});
		}
	}

	async getPushNotificationEndpoint(returnSub: boolean = false) {
		try {
			if (this.swPush.isEnabled && !Capacitor.isNativePlatform()) {
				let result = await this.swPush.requestSubscription({
					serverPublicKey: environment.VAPID_PUBLIC_KEY,
				});

				if (returnSub) {
					return result;
				}
				return result.endpoint;
			} else {
				this.popupHelper.showToast("This device doesn't support push notifications", 'danger');
			}
			return '';
		} catch (error) {
			console.error('Could not subscribe to notifications', error);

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

	async postPushNotificationToken(enableToast: boolean = false) {
		try {
			if (!Capacitor.isNativePlatform()) {
				let sub: any = await this.getPushNotificationEndpoint(true);
				if (sub instanceof PushSubscription) {
					let tempObject: PushSubscriptionJSON = sub.toJSON();

					const pushSubscriptionTemp = {
						endpoint: tempObject.endpoint,
						expirationTime: tempObject.expirationTime,
						p256dh: tempObject.keys.p256dh,
						auth: tempObject.keys.auth,
					};

					const sendUrl = this.globalsService.baseUrl + '/dyn/register-device-push-notification';
					let result: any = await lastValueFrom(this.httpClient.post(sendUrl, pushSubscriptionTemp));
					if (result && enableToast) {
						this.popupHelper.showToast('App successfully registered for push notifications', 'success');
					}
				}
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

	async checkIfCurrentDeviceIsRegisteredForPushNotification() {
		try {
			// get app push notifications endpoint
			let endpoint = await this.getPushNotificationEndpoint();

			if (endpoint) {
				const sendUrl =
					this.globalsService.baseUrl + `/dyn/device-registered-for-push-notification?endpoint=${endpoint}`;
				let { result }: any = await lastValueFrom(this.httpClient.get(sendUrl));
				return result;
			}
			return false;
		} catch (error) {
			this.logger.error(
				'notifications service - checkIfCurrentDeviceIsRegisteredForPushNotification - Failed to check if device is registered for push notifications',
				error
			);
			this.popupHelper.showToast('Failed to check if device is registered for push notifications', 'danger');
			return null;
		}
	}

	async removeDevicesFromPushNotification(removeAllDevices: boolean = false) {
		try {
			let sendUrl = this.globalsService.baseUrl + '/dyn/remove-device-push-notification';
			let endpoint = null;

			// remove all devices
			if (removeAllDevices) {
				sendUrl = sendUrl + '?removeAllDevices=true';
			}
			// remove specific device
			else {
				// get app push notifications endpoint
				endpoint = await this.getPushNotificationEndpoint();
				if (endpoint) {
					sendUrl = sendUrl + `?endpoint=${endpoint}`;
				}
			}
			// if there are one of these two options then send the API request
			if (removeAllDevices || endpoint) {
				let { result }: any = await lastValueFrom(this.httpClient.delete(sendUrl));
				if (result || removeAllDevices) {
					this.popupHelper.showToast('App successfully removed device/s from push notifications', 'success');
					return true;
				} else {
					this.popupHelper.showToast('Failed to remove device from push notifications', 'danger');
					return false;
				}
			} else {
				this.popupHelper.showToast('Failed to remove device from push notifications', 'danger');
			}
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
}
