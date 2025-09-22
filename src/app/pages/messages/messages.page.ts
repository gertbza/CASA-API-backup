import { Component, OnInit, ViewChild } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { MessagesService } from '@services/messages.service';
import { SwiperTabsComponent } from '@components/swiper-tabs/swiper-tabs.component';
import { MessagesComponentComponent } from './messages-component/messages-component.component';

@Component({
	selector: 'app-messages',
	templateUrl: './messages.page.html',
	styleUrls: ['./messages.page.scss'],
})
export class MessagesPage implements OnInit {
	@ViewChild(SwiperTabsComponent, { static: true }) swiperTabs: SwiperTabsComponent;
	@ViewChild('messageComponent', { static: true }) messageComponent: MessagesComponentComponent;

	public interVal: any;

	constructor(
		public globals: GlobalsService,
		private logger: LoggerService,
		public messageService: MessagesService
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		//Deselect any possible preselected contact
		this.messageService.contactSelected = null;
		await this.doRefresh();
		this.interVal = setInterval((t) => {
			if (this.globals) {
				if (this.globals.autoRefreshMessages) {
					//The doRefresh is called to get information from database
					this.doRefresh();
				}
			}
		}, 30 * 1000);
	}

	ionViewWillLeave() {
		clearInterval(this.interVal);
	}

	setTabIndex(tabIndex: number) {
		this.swiperTabs.selectTab(tabIndex);
		// Tab selection is now handled by the app-swiper-tabs component
		// The selectedTab input property controls which tab is active
	}

	async doRefresh() {
		this.logger.debug('Messages page doRefresh');
		await this.messageComponent.refreshData(null);
	}
}
