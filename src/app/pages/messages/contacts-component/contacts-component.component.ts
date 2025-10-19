import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { MessagesPage } from '../messages.page';
import { MessagesService, UserType } from '@services/messages.service';
import { PopupHelper } from '@utils/popup-helper';
import { AvatarHelper } from '@utils/avatar-helper';

@Component({
	selector: 'app-contacts-component',
	templateUrl: './contacts-component.component.html',
	styleUrls: ['./contacts-component.component.scss'],
})
export class ContactsComponentComponent implements OnInit {
	@Output() refreshMessages = new EventEmitter<string>();

	public searchText: string = '';
	public users: UserType[];

	page: number = 0;
	rows: number = 30;
	loadedAllUsers: boolean = false;

	constructor(
		private logger: LoggerService,
		public globals: GlobalsService,
		private messagesPage: MessagesPage,
		public messageService: MessagesService,
		private popupHelper: PopupHelper,
		private avatarHelper: AvatarHelper
	) {}

	ngOnInit() {
		this.refreshData(null);
	}

	async refreshData(event) {
		this.logger.debug('Refreshing Messages page data');
		this.page = 0;
		this.loadedAllUsers = false;
		this.searchText = '';

		await this.fetchData().catch((error) => {
			if (event) event.target.complete();
		});

		if (event) event.target.complete();
	}

	handleSearch(event) {
		this.page = 0;
		this.loadedAllUsers = false;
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
		let users = await this.messageService.getMessageUserList(this.page, this.rows, this.searchText);

		if (newData) {
			this.users = users;
		} else if (users && users.length > 0) {
			this.users = this.users.concat(users);
		}

		if (users.length === 0) {
			this.loadedAllUsers = true;
			this.logger.debug('No more users to load');
			this.popupHelper.showToast('All users have been loaded.', 'success');
		}
	}

	contactSelect(user: UserType) {
		this.messagesPage.setTabIndex(0);
		this.messageService.contactSelected = user;
		this.refreshMessages.emit('contactSelected');
	}

	async onAvatar(userIndex: number) {
		let result = await this.avatarHelper.onAvatar(userIndex);
		if (result) this.refreshMessages.emit('contactSelected');
	}
	trackByFunction(index: number): number {
		return index;
	}
}
