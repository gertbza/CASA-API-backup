import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { TabBarPopoverComponent } from '@components/tab-bar-popover/tab-bar-popover.component';
import { AuthGuard } from '@guards/auth.guard';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '../../../services/globals.service';

@Component({
	selector: 'app-tabs',
	templateUrl: './tabs.page.html',
	styleUrls: ['./tabs.page.scss'],
})
export class TabsPage implements OnInit {
	public tabMenu: any;
	public firstFive: any;
	public lastMenu: any;
	public popover: any;

	constructor(
		public globalsService: GlobalsService,
		private logger: LoggerService,
		private popoverController: PopoverController,
		public authGuard: AuthGuard,
		public location: Location
	) {}

	ngOnInit() {
		this.globalsService.userPermissions.subscribe((value) => {
			this.limitFiveTabs();
		});
	}

	limitFiveTabs() {
		// remove tab options if they aren't allowed
		this.tabMenu = this.globalsService.tabMenu.filter((obj) => this.authGuard.canDisplay(obj.permissionsIndex));
		if (this.tabMenu.length > 4) {
			this.tabMenu.push(this.tabMenu[this.tabMenu.length]);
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
		});
		//const popover = await this.popoverController.create(PopoverPage)
		return this.popover.present();
	}

	public closePopOver() {
		this.popover.dismiss();
	}
}
