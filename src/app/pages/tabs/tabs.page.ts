import { Component, OnInit } from '@angular/core';
import { TabBarPopoverComponent } from '@components/tab-bar-popover/tab-bar-popover.component';
import { PopoverController } from '@ionic/angular';
import { NGXLogger } from 'ngx-logger';

import { GlobalsService } from '../../../services/globals.service';

@Component({
	selector: 'app-tabs',
	templateUrl: './tabs.page.html',
	styleUrls: ['./tabs.page.scss'],
})
export class TabsPage implements OnInit {
	globals: GlobalsService;

	public tabMenu = this.globService.tabMenu;
	public firstFive: any;
	public lastMenu: any;
	public popover: any;

	constructor(
		private globService: GlobalsService,
		private logger: NGXLogger,
		private popoverController: PopoverController
	) {
		this.globals = this.globService;
	}

	ngOnInit() {
		this.limitFiveTabs();
	}

	limitFiveTabs() {
		if (this.tabMenu.length > 4) {
			this.tabMenu.push(this.tabMenu[this.tabMenu.length]);
			//this.tabMenu.push({title:'',url:'',icon:''})
			for (var i = this.tabMenu.length - 1; i >= 4; i--) {
				this.tabMenu[i] = this.tabMenu[i - 1];
			}
			this.tabMenu[3] = {
				title: 'more',
				index: 0,
				url: 'messages',
				icon: 'chevron-up-circle-outline',
				allowed: true,
			};

			//this.logger.log(this.tabMenu);

			this.firstFive = this.tabMenu.slice(0, 3);
			this.lastMenu = this.tabMenu.slice(4, this.tabMenu.length).reverse(); // reverse the last menu items to keep the flow
		}
	}

	async showPopOver(ev: any) {
		//Activated when more-button is clicked
		this.popover = await this.popoverController.create({
			component: TabBarPopoverComponent,
			componentProps: { popOverList: this.lastMenu },
			event: ev,
			// mode: 'ios',
			// translucent: true,
			cssClass: 'tab-popover-class',
			// keyboardClose: false,
			// animated: true,
			
		});
		//const popover = await this.popoverController.create(PopoverPage)
		return this.popover.present();
	}

	public closePopOver() {
		this.popover.dismiss();
	}
}
