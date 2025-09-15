import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { MessagesService } from '@services/messages.service';
// import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ApiService } from '@services/api.service';
import { PopoverController } from '@ionic/angular';

@Component({
	selector: 'app-messages',
	templateUrl: './messages.page.html',
	styleUrls: ['./messages.page.scss'],
})
export class MessagesPage implements OnInit {
	messageTimer: any;

	public chatId: number = 0;
	public interVal: any;
	constructor(
		private apiService: ApiService, // TODO - MUST CONSOLIDATE API SERVICES!!!!!!
		public globals: GlobalsService,
		private logger: LoggerService,
		private popoverController: PopoverController,
		public messageService: MessagesService
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		//Deselct any possible preselected contact
		this.messageService.contactSelected = false;
		await this.doRefresh(null);
		this.interVal = setInterval((t) => {
			if (this.globals) {
				if (this.globals.autoRefreshMessages) {
					//The doRefresh is called to get information from database
					this.doRefresh(null);
				}
			}
			// this.logger.log('Refresh');
		}, 10 * 1000);
	}

	ionViewWillLeave() {
		clearInterval(this.interVal);
	}

	setTabIndex() {
		// Tab selection is now handled by the app-swiper-tabs component
		// The selectedTab input property controls which tab is active
	}

	async doRefresh(event) {
		//this.chatId = this.messagesPage.chatId;

		this.logger.debug('Messages page doRefresh');

		await this.messageService.getMessages(true);

		if (event) event.target.complete();
	}
}
