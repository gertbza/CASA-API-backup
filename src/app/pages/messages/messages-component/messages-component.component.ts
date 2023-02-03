import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { MessagesService } from '@services/messages.service';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ApiService } from '@services/api.service';
import { PopoverController } from '@ionic/angular';
import { MessagesPage } from '../messages.page';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';

@Component({
	selector: 'app-messages-component',
	templateUrl: './messages-component.component.html',
	styleUrls: ['./messages-component.component.scss'],
})
export class MessagesComponentComponent implements OnInit {
	loading: any;
	tmp: any;
	apiUrl: string;
	profileImage: any;
	messageTimer: any;

	public chatId: number;
	public searchText = '';
	private api_messages = [];
	public Messages = [];

	constructor(
		private apiService: ApiService, // TODO - MUST CONSOLIDATE API SERVICES!!!!!!
		public globals: GlobalsService,
		private _api: ApiGatewayService,
		private logger: LoggerService,
		private popoverController: PopoverController,
		public messageService: MessagesService,
		private messagesPage: MessagesPage
	) {}

	ngOnInit() {}

	onReply(toUser: number) {
		this.logger.debug('Messages - onReply toUser', toUser);
		// this.messageService.toUser = toUser;
		this.messageService.newMessage(toUser);
	}

	async onAvatar(userIndex: number) {
		let userBio: any = await this.apiService.getBio(userIndex);

		const popover = await this.popoverController.create({
			component: UserBioComponent,
			componentProps: { user: userBio, buttons: { message: true, call: false, book: false } },
			cssClass: 'popover-width-large',
			translucent: true,
		});

		await popover.present();
		let data = await popover.onDidDismiss();
		if (data?.data?.reloadPage) {
			await this.messageService.getMessages(true);
		}
	}

	async doRefresh(event) {
		this.chatId = this.messagesPage.chatId;

		this.logger.debug('Messages page doRefresh');

		this.logger.debug('Messages page doRefresh');
		this.messageService.contactSelected = false;
		await this.messageService.getMessages(true);

		if (event) event.target.complete();
	}

	// loads this function every time the user has scrolled bellow 75% of the page
	async loadDataOnScroll(ev) {
		this.logger.log('Loading Test');
		await this.messageService.getMessages(false, true, ev);
		ev.target.complete();
	}
}
