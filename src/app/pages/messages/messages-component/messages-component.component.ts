import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { MessagesService } from '@services/messages.service';
import { MessagesHelper } from '@utils/messages-helper';
import { PopupHelper } from '@utils/popup-helper';
import { MessageObj } from '@models/messageObj.model';
import { AvatarHelper } from '@utils/avatar-helper';
import { GlobalsService } from '@services/globals.service';

@Component({
	selector: 'app-messages-component',
	templateUrl: './messages-component.component.html',
	styleUrls: ['./messages-component.component.scss'],
})
export class MessagesComponentComponent implements OnInit {
	public searchText = '';

	public messages: MessageObj[];
	page: number = 0;
	rows: number = 40;
	loadedAllMessages: boolean = false;

	constructor(
		public globalsService: GlobalsService,
		private messagesHelper: MessagesHelper,
		private logger: LoggerService,
		public messageService: MessagesService,
		private popupHelper: PopupHelper,
		private avatarHelper: AvatarHelper
	) {}

	ngOnInit() {}

	async refreshData(event) {
		this.logger.debug('Refreshing Users page data');
		this.page = 0;
		this.loadedAllMessages = false;
		this.searchText = '';

		await this.fetchData().catch((error) => {
			if (event) event.target.complete();
		});

		if (event) event.target.complete();
	}

	handleSearch(event) {
		this.page = 0;
		this.loadedAllMessages = false;

		this.searchText = event?.detail?.value ? event?.detail?.value : '';

		this.fetchData();
	}

	async handleScroll(event) {
		this.page++;
		await this.fetchData(false).catch((error) => {
			if (event) event.target.complete();
		});

		if (event) event.target.complete();
	}

	async fetchData(newData: boolean = true) {
		let messages = await this.messageService.getMessages(this.page, this.rows, this.searchText);

		if (newData) {
			this.messages = messages;
		} else if (messages && messages.length > 0) {
			this.messages = this.messages.concat(messages);
		}
		if (messages.length === 0) {
			this.loadedAllMessages = true;
			this.logger.debug('No more messages to load');
			this.popupHelper.showToast('All messages have been loaded.', 'success');
		}
	}

	async newMessage() {
		let result = await this.messagesHelper.newMessage();
		if (result) this.refreshData(null);
	}

	async onReply(toUser: number) {
		this.logger.debug('Messages - onReply toUser', toUser);

		let result = await this.messagesHelper.newMessage(toUser);
		if (result) this.refreshData(null);
	}

	async onAvatar(userIndex: number) {
		let result = await this.avatarHelper.onAvatar(userIndex);
		if (result) this.refreshData(null);
	}

	async clearSelectedContact() {
		this.messageService.contactSelected = null;
		await this.refreshData(null);
	}

	trackByFunction(index: number): number {
		return index;
	}
}
