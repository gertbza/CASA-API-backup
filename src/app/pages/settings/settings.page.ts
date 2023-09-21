import { Component, OnInit } from '@angular/core';
import { HelpService } from 'app/core/services/help.service';
import { UntypedFormGroup } from '@angular/forms';

import { GlobalsService } from '../../../services/globals.service';
import { NotificationsService } from '@services/notifications.service';
import { PopupHelper } from '@utils/popup-helper';

@Component({
	selector: 'app-settings',
	templateUrl: './settings.page.html',
	styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
	public stationSettings: UntypedFormGroup;
	public numDips: number;
	public pumps: Array<number> = [];

	deviceRegistered: boolean = false;

	constructor(
		public helpService: HelpService,
		public globalsService: GlobalsService,
		public notificationsService: NotificationsService,
		private popupHelper: PopupHelper
	) {}

	ngOnInit() {}

	ngDoCheck() {}

	async ionViewWillEnter() {
		this.deviceRegistered = false;
	}

	// Enable/Diable automatic download of messages
	autoMessages(e: any) {
		this.globalsService.autoRefreshMessages = e.target.checked;
	}

	async checkIfDeviceIsRegister() {
		this.deviceRegistered = await this.notificationsService.checkIfCurrentDeviceIsRegisteredForPushNotification();
		if (this.deviceRegistered) {
			this.popupHelper.showToast('This device is registered push notifications', 'success');
		} else if (this.deviceRegistered === false) {
			this.popupHelper.showToast('This device is not registered push notifications', 'warning');
		}
	}

	async registerDeviceForPushNotifications() {
		await this.notificationsService.registerDeviceForPushNotification(true);
		this.notificationsService.pushNotificationInAppNotificationsSetup;
		this.deviceRegistered = await this.notificationsService.checkIfCurrentDeviceIsRegisteredForPushNotification();
	}

	async removePushNotifications(removeAllDevices: boolean = false) {
		if (await this.notificationsService.removeDevicesFromPushNotification(removeAllDevices)) {
			this.deviceRegistered =
				await this.notificationsService.checkIfCurrentDeviceIsRegisteredForPushNotification();
		}
	}
}
