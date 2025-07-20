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
	pushNotificationToken: BehaviorSubject<string | null> = new BehaviorSubject(null);
	pushNotificationEndpoint: BehaviorSubject<PushSubscriptionJSON | null> = new BehaviorSubject(null);

	constructor(
		private logger: LoggerService,
		private globalsService: GlobalsService,
		private swPush: SwPush,
		private httpClient: HttpClient,
		private popupHelper: PopupHelper
	) {
		    // Set up listeners IMMEDIATELY when service is created
    this.setupNativePushNotificationsListeners();
    this.pushNotificationInAppNotificationsSetup();
	}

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

<<<<<<< HEAD
async setupNativePushNotificationsListeners() {
    if (Capacitor.isNativePlatform()) {
        this.logger.info('Setting up push notification listeners for native platform...');
=======
	async setupPushNotificationsListeners() {
		if (Capacitor.isNativePlatform()) {
			this.logger.info('Push notification listeners for native setup.');
>>>>>>> origin/develop

        // On success, we should be able to receive notifications
        PushNotifications.addListener('registration', async (token: Token) => {
            this.logger.info('🎉 Push notification native registration SUCCESS!', token);
            this.logger.info('Token value:', token.value);
            
            this.registeredForPushNotifications.next(true);
            this.pushNotificationToken.next(token.value);

            const pushSubscriptionTemp: postPushNotificationData = {
                token: token.value,
            };
            
            this.logger.info('Sending token to server...', pushSubscriptionTemp);
            let result = await this.postPushNotificationInfoForAllDevices(pushSubscriptionTemp);
            this.logger.info('Server response:', result);
            
            if (result) {
                this.popupHelper.showToast('App successfully registered for push notifications', 'success');
            }
        });

<<<<<<< HEAD
        // Some issue with our setup and push will not work
        PushNotifications.addListener('registrationError', (error: any) => {
            this.logger.error('❌ Push notification native registrationError', error);
            this.popupHelper.showToast('Failed to register for push notifications: ' + JSON.stringify(error), 'danger');
        });
        
        this.logger.info('Push notification listeners set up complete');
    }
}

async registerDeviceForPushNotification(enableToast: boolean = false) {
    try {
        // check if platform is native
        if (Capacitor.isNativePlatform()) {
            this.logger.info('Starting iOS push notification registration...');
            
            // Check permissions first
            let permStatus = await PushNotifications.checkPermissions();
            this.logger.info('Current permission status:', permStatus);
=======
			// Some issue with our setup and push will not work
			PushNotifications.addListener('registrationError', (error: any) => {
				this.logger.error('Push notification native registrationError', error);
			});
		} else if (this.swPush.isEnabled) {
			this.swPush.subscription.subscribe((value) => {
				this.logger.info(
					'notifications.service - setupPushNotificationsListeners - web push notification subscription',
					value
				);
				if (value) this.pushNotificationEndpoint.next(value.toJSON());
			});
		}
	}

	async registerDeviceForPushNotification(enableToast: boolean = false): Promise<boolean> {
		try {
			// check if platform is native
			if (Capacitor.isNativePlatform()) {
				// if platform is native then register for push notifications
				let permStatus = await PushNotifications.checkPermissions();
>>>>>>> origin/develop

            if (permStatus.receive === 'prompt') {
                this.logger.info('Requesting push notification permissions...');
                permStatus = await PushNotifications.requestPermissions();
                this.logger.info('Permission request result:', permStatus);
            }

            if (permStatus.receive !== 'granted') {
                throw new Error('User denied permissions!');
            }

            this.logger.info('Permissions granted, calling PushNotifications.register()...');
            await PushNotifications.register();
            this.logger.info('PushNotifications.register() called successfully');
            
            // Note: The actual registration success will be handled by the listener
            // Don't set registeredForPushNotifications.next(true) here
        }
			// check if platform is web and has service worker. (Capacitor.getPlatform() === 'ios' && this.globalsService.configData.isPwaInstalled) is used to check if platform is ios and pwa is installed because ios does not support push notifications without installing pwa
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
			return true;
		} catch (error) {
			this.logger.error(
				'notifications service - postPushNotificationToken - failed to upload push notification token',
				error
			);
			if (enableToast) {
				this.popupHelper.showToast('Failed to register App for push notifications', 'danger');
			}
			return false;
		}
	}

	async getPushNotificationEndpointWeb(): Promise<PushSubscriptionJSON | null> {
		try {
			this.logger.info(
				'notifications.service - getPushNotificationEndpointWeb - register for web push notifications'
			);

			if (this.pushNotificationEndpoint?.value) {
				this.logger.info('notifications.service - Already requested for subscription');
				return this.pushNotificationEndpoint?.value;
			}

			let result = await this.swPush
				.requestSubscription({ serverPublicKey: environment.VAPID_PUBLIC_KEY })
				.catch(async (error) => {
					// if there is a key  error like it being changed then this should solve it.
					if (error.name === 'InvalidAccessError') {
						this.logger.info(
							'notifications.service - getPushNotificationEndpointWeb - re-register push notification'
						);
						await this.swPush.unsubscribe();
						return await this.swPush.requestSubscription({
							serverPublicKey: environment.VAPID_PUBLIC_KEY,
						});
					}
					throw error;
				});
			let pushNotifyData = result.toJSON();
			if (pushNotifyData?.endpoint) {
				this.pushNotificationEndpoint.next(pushNotifyData);
				return pushNotifyData;
			} else {
				throw new Error(
					'notifications.service - getPushNotificationEndpointWeb - Could not get endpoint information for push notifications.'
				);
			}
		} catch (error) {
			this.logger.error('Could not subscribe to notifications', error);

			if (error?.message?.toLowerCase()?.search('permission denied') != -1) {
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
			if (this.swPush.isEnabled && !Capacitor.isNativePlatform()) {
				// get web app push notifications endpoint
				await this.getPushNotificationEndpointWeb();
			}

			let sendUrl = new URL(this.globalsService.baseUrl + `/dyn/device-registered-for-push-notification`);
			if (this.pushNotificationToken.value) {
				sendUrl.searchParams.append('token', this.pushNotificationToken.value);
			} else {
				// get app push notifications endpoint
				sendUrl.searchParams.append('endpoint', this.pushNotificationEndpoint.value.endpoint);
			}

			// if not endpoint or token then return null and show popover message
			if (!this.pushNotificationToken.value && !this.pushNotificationEndpoint.value) {
				this.popupHelper.showToast(
					'Unable to check if device is registered for push notifications.',
					'warning'
				);
				return null;
			}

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
			throw error;
		}
	}

	async removeDevicesFromPushNotification(removeAllDevices: boolean = false) {
		try {
			// let sendUrl = this.globalsService.baseUrl + '/dyn/remove-device-push-notification';
			let sendUrl = new URL(this.globalsService.baseUrl + '/dyn/remove-device-push-notification');

			// remove all devices
			if (removeAllDevices) {
				sendUrl.searchParams.append('removeAllDevices', removeAllDevices.toString());
			}
			// remove specific device
			else {
				if (this.pushNotificationToken.value) {
					sendUrl.searchParams.append('token', this.pushNotificationToken.value);
				} else {
					// get app push notifications endpoint
					sendUrl.searchParams.append('endpoint', this.pushNotificationEndpoint.value.endpoint);
				}
				// if not endpoint or token then return null and show popover message
				if (!this.pushNotificationToken.value && !this.pushNotificationEndpoint.value) {
					this.popupHelper.showToast('Unable to register device from push notifications.', 'warning');
					return null;
				}
			}

			let { result }: any = await lastValueFrom(this.httpClient.delete(sendUrl.href));
			this.pushNotificationToken.next(null);
			this.pushNotificationEndpoint.next(null);
			this.registeredForPushNotifications.next(false);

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
