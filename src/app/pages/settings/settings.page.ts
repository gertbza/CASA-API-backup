import { Component, OnInit } from '@angular/core';
import { HelpService } from 'app/core/services/help.service';
import { FormGroup } from '@angular/forms';

import { GlobalsService } from '../../../services/globals.service';
import { NotificationsService } from '@services/notifications.service';

@Component({
	selector: 'app-settings',
	templateUrl: './settings.page.html',
	styleUrls: ['./settings.page.scss'],
})
export class SettingsPage implements OnInit {
	public stationSettings: FormGroup;
	public numDips: number;
	public pumps: Array<number> = [];

	deviceRegistered: boolean = false;

	constructor(
		public helpService: HelpService,
		public globalsService: GlobalsService,
		public notificationsService: NotificationsService
	) {}

	ngOnInit() {}

	ngDoCheck() {}

	async ionViewWillEnter() {
		this.deviceRegistered = false;
		this.deviceRegistered = await this.notificationsService.checkIfCurrentDeviceIsRegisteredForPushNotification();
	}

	// Enable/Diable automatic download of messages
	autoMessages(e: any) {
		this.globalsService.autoRefreshMessages = e.target.checked;
	}

	async registerDeviceForPushNotifications() {
		await this.notificationsService.postPushNotificationToken();
		this.deviceRegistered = await this.notificationsService.checkIfCurrentDeviceIsRegisteredForPushNotification();
	}

	async removePushNotifications(removeAllDevices: boolean = false) {
		if (await this.notificationsService.removeDevicesFromPushNotification(removeAllDevices)) {
			this.deviceRegistered = false;
		}
	}
}
