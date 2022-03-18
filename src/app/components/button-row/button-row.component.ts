import { NGXLogger } from 'ngx-logger';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { TabBarPopoverComponent } from '@components/tab-bar-popover/tab-bar-popover.component';
import { PopoverController } from '@ionic/angular';
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

export class buttonRowObj {
	id: string;
	icon: string;
	name: string;
	authIndex: string | Array<string>;
	routerLink?: string;
	allowedStatues?: Array<number>;
	excludedStatues?: Array<number>;

	constructor() {}
}

@Component({
	selector: 'app-button-row',
	templateUrl: './button-row.component.html',
	styleUrls: ['./button-row.component.scss'],
})
export class ButtonRowComponent implements OnInit {
	@Input() buttonArray: Array<buttonRowObj>;
	@Input() index: object = null;
	@Input() currentStatues: string = '';
	@Input() disableButtonById: Array<any> = [];

	@Output() iconClick: EventEmitter<any> = new EventEmitter();


	public popover: any;

	constructor(
		public authGuard: AuthGuard,
		private router: Router,
		private popoverController: PopoverController,
		private logger: NGXLogger,
		private route: ActivatedRoute
	) {}

	ngOnInit() {
		// this.lastMenu = this.buttonArray.slice(4, this.buttonArray.length).reverse();
	}

	checkAllowedStatues(allowedStatues, excludedStatues) {
		if (allowedStatues) {
			if (allowedStatues.indexOf(this.currentStatues) > -1) {
				return true;
			} else {
				return false;
			}
		}
		if (excludedStatues) {
			if (excludedStatues.indexOf(this.currentStatues) > -1) {
				return false;
			} else {
				return true;
			}
		}
		return true;
	}

	disableById(buttonId: string) {
		for (const item of this.disableButtonById) {
			if (item.id === buttonId && item.disable && item.atSpecificStatues === this.currentStatues) {
				return true;
			}
		}
		return false;
	}

	async showPopOver(ev: any) {
		//Activated when more-button is clicked
		this.popover = await this.popoverController.create({
			component: TabBarPopoverComponent,
			componentProps: { popOverList: this.buttonArray.slice(4, this.buttonArray.length).reverse() },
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
