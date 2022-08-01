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

@Component({
	selector: 'app-contacts-component',
	templateUrl: './contacts-component.component.html',
	styleUrls: ['./contacts-component.component.scss'],
})
export class ContactsComponentComponent implements OnInit {
	@ViewChild('info') information;

	public api_users: [];
	public searchText;

	public users: [];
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

	async ngOnInit() {
		await this.doRefresh(null);
	}

	async doRefresh(event) {
		//	this.chatId = this.messagesPage.chatId;

		this.logger.debug('Users page doRefresh');

		// await this.messageService.getDataFromApi();
		// this.Messages = this.messageService.searchMessages
		await this._api
			.getUsers()
			.then((response) => {
				this.api_users = response.users;
				this.users = this.usersFill(this.api_users);
			})
			.catch((err) => {
				//  this.logger.log('Niks');
				this.logger.log(err);
			});

		if (event) event.target.complete();
	}

	usersFill(apiData: any) {
		let users_ = [];
		for (let obj in apiData) {
			users_[obj] = {
				id: apiData[obj]['id'],
				fname: apiData[obj]['fname'],
				lname: apiData[obj]['lname'],
				name: apiData[obj]['fname'] + ' ' + apiData[obj]['lname'],
			};
		}
		return <any>users_;
	}

	contactSelect(e) {
		this.messagesPage.setTabIndex();
		this.messageService.restrictToContact(e.fname + ' ' + e.lname);
	}

	async onAvatar(userIndex: any) {
		let userBio: any = await this.apiService.getUserBio(userIndex);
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
