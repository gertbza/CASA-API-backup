import { Component, Input, OnInit } from '@angular/core';
import { RestService } from '@services/rest.service';
import { GlobalsService } from '@services/globals.service';
import { NewMessageObj } from '@models/newMessageObj.model';
import { formatDate } from '@angular/common';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { PopoverController } from '@ionic/angular';
import { MessageRecipientsComponent } from './message-recipients/message-recipients.component';

// TODO - Left align to dropdown
// TODO - Add gravatar
// TODO - Add validation for message and safety check
// TODO - Send correct date/time

@Component({
	selector: 'app-send-message',
	templateUrl: './send-message.component.html',
	styleUrls: ['./send-message.component.scss'],
})
export class SendMessageComponent implements OnInit {
	@Input() toUser?: number;

	users: UserObj[];
	selectedUsers: UserObj[] = [];
	newMessage = new NewMessageObj();

	globals: GlobalsService;

	constructor(
		private api: RestService,
		private popup: PopupHelper,
		private globService: GlobalsService,
		private logger: LoggerService,
		public popoverController: PopoverController
	) {
		// this.users = this.api;
		this.globals = this.globService;
		// let newMessage = {};
	}

	async ngOnInit() {
		// Display loading indicator while waiting for http request to complete
		// await this.popup.showLoading('Loading ...');

		// Load the data
		this.api.getData('/dyn/users').subscribe((data) => {
			this.users = data.users;
			this.logger.debug('users', this.users);
			// this.popup.dismissLoading();
		});

		this.logger.debug('New message ngOninit, toUser', this.toUser);

		this.toUser ? (this.newMessage.toId = this.toUser) : null;
	}

	async showRecipients(){
		const popover = await this.popoverController.create({
			component: MessageRecipientsComponent,
			translucent: true,
			backdropDismiss: true,
			cssClass: 'popover-width-normal',
			componentProps: {
				context: 'invitations'
			},
		});

		await popover.present();

		await popover.onDidDismiss().then((data) => {});
	}

	sendMessage() {
		this.newMessage.fromId = this.globals.configData.userId;

		// Get current date and time
		var today = new Date();

		this.newMessage.dateTimePosted = formatDate(today, 'yyyy-MM-dd HH:mm:ss', 'en-US', '+0200');
		this.logger.debug('sendMessage prepared', this.newMessage);

		this.api.sendMessage(this.newMessage).subscribe((result) => {
			this.logger.debug('sendMessage result', result);
			if (result) {
				// this.resetMessage();
				this.popup.showToast('Message sent ...', 'success');
				this.popoverController.dismiss();
				// this.router.navigateByUrl(this.globService.previousUrl.getValue())
			} else {
				this.popup.showToast('Something went wrong. Message could not be sent ... ', 'danger');
				this.popoverController.dismiss();
			}

			// TODO - Add message indicating sent or error
		});
	}

	onSelect(i) {
		this.newMessage.toId = i.value;
		this.logger.debug('User selected', this.newMessage.toId);

		// TODO - Find a more elegant solution for this
	}
	
	checkKey(event) {
		this.logger.log(event)
		if (event.key === 'Enter' && event.ctrlKey) {
			this.sendMessage();
		}
	}

	closePopover() {
		this.popoverController.dismiss(false);
	}
}
