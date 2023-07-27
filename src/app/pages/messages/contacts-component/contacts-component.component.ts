import { AfterViewInit, Component, Input, OnInit, ViewChild } from '@angular/core';
import { RestService } from '@services/rest.service';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { MessagesPage } from '../messages.page';
import { MessagesService } from '@services/messages.service';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ApiService } from '@services/api.service';
import { PopoverController } from '@ionic/angular';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';

interface userType {
	id: number;
	title: string;
	fname: string;
	lname: string;
	councilRegistrationNo: string;
	email: string;
	mobileNo: string;
}

@Component({
	selector: 'app-contacts-component',
	templateUrl: './contacts-component.component.html',
	styleUrls: ['./contacts-component.component.scss'],
})
export class ContactsComponentComponent implements OnInit {
	@ViewChild('info') information;

	public searchText;

	public users: userType[];

	page: number = 1;
	rows: number = 40;

	constructor(
		private logger: LoggerService,
		private api: RestService,
		public globals: GlobalsService,
		private messagesPage: MessagesPage,
		private apiService: ApiService,
		private popoverController: PopoverController,
		public messageService: MessagesService,
		private _api: ApiGatewayService
	) {}

	/**
	 * Called when the component is initialized.
	 * Calls the refreshData function to fetch the initial data.
	 */
	ngOnInit() {
		this.refreshData(null);
	}

	/**
	 * Refreshes the users list data.
	 * Clears the current users list, resets the page counter and search text, and fetches data again.
	 * @param event The event object of the refresh action. Used to complete the refresh action when data fetch is done.
	 */
	refreshData(event) {
		this.logger.debug('Refreshing Users page data');
		this.page = 1;
		this.users = [];
		this.searchText = '';

		this.fetchData().then(() => {
			if (event) event.target.complete();
		});
	}

	/**
	 * Handles the search functionality.
	 * Clears the current users list, resets the page counter, sets the new search text and fetches data again.
	 * @param event The event object of the search action. Contains the search text.
	 */
	handleSearch(event) {
		this.page = 1;
		this.users = [];
		this.searchText = event?.detail?.value ? event?.detail?.value : '';

		this.fetchData();
	}

	/**
	 * Fetches more data when the user scrolls down the page.
	 * Increases the page counter and fetches data again.
	 * @param event The event object of the scroll action. Used to complete the scroll action when data fetch is done.
	 */
	handleScroll(event) {
		this.page++;
		this.fetchData().then(() => {
			event.target.complete();
		});
	}

	/**
	 * Fetches data from the API and updates the users list.
	 */
	fetchData() {
		return this._api
			.getUsers(this.page, this.rows, this.searchText)
			.then((response) => {
				this.users.push(...response.users);
			})
			.catch((err) => {
				this.logger.log('Error fetching users data', err);
			});
	}

	contactSelect(e) {
		this.messagesPage.setTabIndex();
		this.messageService.restrictToContact(e.fname + ' ' + e.lname);
	}

	async onAvatar(userIndex: any) {
		let userBio: any = await this.apiService.getBio(userIndex);
		this.logger.log('userBio', userBio);

		const popover = await this.popoverController.create({
			component: UserBioComponent,
			componentProps: { user: userBio, buttons: { message: true, call: false, book: false } },
			cssClass: 'popover-width-large',
			translucent: true,
		});

		await popover.present();
	}
}
