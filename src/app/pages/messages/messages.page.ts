import { Component, OnInit, ViewChild } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { MessagesService } from '@services/messages.service';
// import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ApiService } from '@services/api.service';
import { PopoverController } from '@ionic/angular';
import { SuperTabs } from '@ionic-super-tabs/angular';

@Component({
	selector: 'app-messages',
	templateUrl: './messages.page.html',
	styleUrls: ['./messages.page.scss'],
})
export class MessagesPage implements OnInit {
	@ViewChild(SuperTabs) superTabs: SuperTabs;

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
		this.superTabs.selectTab(0);
	}

	async doRefresh(event) {
		//this.chatId = this.messagesPage.chatId;

		this.logger.debug('Messages page doRefresh');

		await this.messageService.getMessages(true);

		if (event) event.target.complete();
	}
}
