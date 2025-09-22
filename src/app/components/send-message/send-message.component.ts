import { Component, Input, OnInit } from '@angular/core';
import { GlobalsService } from '@services/globals.service';
import { NewMessageObj } from '@models/newMessageObj.model';
import { formatDate } from '@angular/common';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { PopoverController } from '@ionic/angular';
import { MessagesService, UserType } from '@services/messages.service';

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
	replyToUserId: number = null;
	users: UserType[] = [];
	selectedUsers: UserType[] = [];

	newMessage = new NewMessageObj();

	constructor(
		private popup: PopupHelper,
		private logger: LoggerService,
		public popoverController: PopoverController,
		private messagesService: MessagesService
	) {}

	async ngOnInit() {
		// Display loading indicator while waiting for http request to complete
		await this.popup.showLoading('Loading ...');

		// Load the data
		this.users = await this.messagesService.getMessageUserList();
		for (let user of this.users) {
			user['fullName'] = user.fname + ' ' + user.lname;
		}
		this.logger.debug('users', this.users);

		if (this.messagesService.contactSelected && !this.replyToUserId) {
			this.selectedUsers.push(this.users.find((user) => user.id === this.messagesService.contactSelected.id));
		}

		if (this.replyToUserId) {
			this.selectedUsers.push(this.users.find((user) => user.id === this.replyToUserId));
		}

		await this.popup.dismissLoading();
	}

	async sendMessage() {
		// Get user list
		let toList = this.selectedUsers.map((user) => user.id);

		this.logger.debug('sendMessage prepared', this.newMessage);

		await this.messagesService.sendMessage({
			dateTimePosted: new Date().toISOString(),
			text: this.newMessage.text,
			toId: toList,
		});

		this.popoverController.dismiss({ autoDismiss: true });
	}

	onSelect(i) {
		// this.newMessage.toId = i.value;
		this.logger.debug('User selected', this.newMessage.toId);
		this.logger.log('selected users', this.selectedUsers, i);
	}

	checkKey(event) {
		this.logger.log(event);
		if (event.key === 'Enter' && event.ctrlKey) {
			this.sendMessage();
		}
	}

	closePopover() {
		this.popoverController.dismiss(false);
	}
}
