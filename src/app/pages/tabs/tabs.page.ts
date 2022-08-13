import { Message } from '@angular/compiler/src/i18n/i18n_ast';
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
	globals: GlobalsService;

	public tabMenu: any;
	public firstFive: any;
	public lastMenu: any;
	public popover: any;

	constructor(
		private globService: GlobalsService,
		private logger: LoggerService,
		private popoverController: PopoverController,
		public authGuard: AuthGuard
	) {
		this.globals = this.globService;
	}

	ngOnInit() {
		this.tabMenu = this.globService.tabMenu;
		this.limitFiveTabs();
	}

	removeTabs(){
		this.logger.log('before removed a tab', this.tabMenu);
		for(let i:number = 0; i<this.tabMenu.length; i++){
			this.logger.log('tab--', this.tabMenu[i].title, this.tabMenu[i].title == 'Messages', 'can view?', this.authGuard.canDisplay('1'))
			if(this.tabMenu[i].title == 'Messages' && this.authGuard.canDisplay('1') == false){
                this.tabMenu.splice(i, 1);
				this.logger.log('tab--removed a tab', this.tabMenu);
            }
		}
		this.logger.log('tab-- done checking messages');
		for(let i:number = 0; i<this.tabMenu.length; i++){
			this.logger.log('tab--', this.tabMenu[i].title, this.tabMenu[i].title == 'Events', 'can view?', this.authGuard.canDisplay('2'))
			if(this.tabMenu[i].title == 'Events' && this.authGuard.canDisplay('2') == false){
                this.tabMenu.splice(i, 1);
				this.logger.log('tab--removed a tab', this.tabMenu);
            }
		}
		this.logger.log('tab-- done checking Events');

		for(let i:number = 0; i<this.tabMenu.length; i++){
			this.logger.log('tab--', this.tabMenu[i].title, this.tabMenu[i].title == 'Store', 'can view?', this.authGuard.canDisplay('3'))
			if(this.tabMenu[i].title == 'Store' && this.authGuard.canDisplay('3') == false){
                this.tabMenu.splice(i, 1);
				this.logger.log('tab--removed a tab', this.tabMenu);
            }
		}
		this.logger.log('tab-- done checking Store');

		for(let i:number = 0; i<this.tabMenu.length; i++){
			this.logger.log('tab--', this.tabMenu[i].title, this.tabMenu[i].title == 'Members', 'can view?', this.authGuard.canDisplay('4'))
			if(this.tabMenu[i].title == 'Members' && this.authGuard.canDisplay('4') == false){
                this.tabMenu.splice(i, 1);
				this.logger.log('tab--removed a tab', this.tabMenu);
            }
		}
		this.logger.log('tab-- done checking Members');

	}

	limitFiveTabs() {
		this.removeTabs();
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
		});
		//const popover = await this.popoverController.create(PopoverPage)
		return this.popover.present();
	}

	public closePopOver() {
		this.popover.dismiss();
	}
}
