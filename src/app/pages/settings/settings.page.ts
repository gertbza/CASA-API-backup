import { Component, OnInit } from '@angular/core';
import { HelpService } from 'app/core/services/help.service';
import { FormBuilder, ValidatorFn, FormGroup, Validators, FormControl } from '@angular/forms';
import { ValidationFunctions } from '../../components/validators';
import { GlobalsService } from '../../../services/globals.service';
import { ActionSheetController } from '@ionic/angular';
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

	constructor(
		public helpService: HelpService,
		public globServs: GlobalsService,
		private notificationsService: NotificationsService
	) {}

	pushToken = 'none';

	ngOnInit() {}

	ngDoCheck() {}

	// Enable/Diable automatic download of messages
	autoMessages(e: any) {
		this.globServs.autoRefreshMessages = e.target.checked;
	}

	async enablePushNotifications() {
		this.pushToken = await this.notificationsService.init();
	}
}
