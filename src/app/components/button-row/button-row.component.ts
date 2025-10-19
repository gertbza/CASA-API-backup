import { LoggerService } from '@services/logger.service';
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

export interface addToButtonNameById {
	id: string;
	name: string;
	replaceWholeName?: boolean;
}

export interface disableButtonById {
	id: string;
	disable: boolean | string;
}

export interface hideButtonById {
	id: string;
	hide: boolean | string;
}

@Component({
	selector: 'app-button-row',
	templateUrl: './button-row.component.html',
	styleUrls: ['./button-row.component.scss'],
})
export class ButtonRowComponent implements OnInit {
	@Input() buttonArray: Array<buttonRowObj>;
	@Input() index: number = null;
	@Input() currentStatues: number = null;
	@Input() disableButtonById: Array<disableButtonById> = [];
	@Input() hideButtonById: Array<hideButtonById> = [];
	@Input() addToButtonNameById: Array<addToButtonNameById> = [];

	@Output() iconClick: EventEmitter<any> = new EventEmitter();

	public popover: any;

	constructor(
		public authGuard: AuthGuard,
		private router: Router,
		private popoverController: PopoverController,
		private logger: LoggerService,
		private route: ActivatedRoute
	) {}

	ngOnInit() {
		// this.lastMenu = this.buttonArray.slice(4, this.buttonArray.length).reverse();
	}

	// return name by id
	nameById(originalName: string, id: string) {
		let item = this.addToButtonNameById.find((obj) => obj.id === id);
		let string = originalName;
		if (item?.replaceWholeName) {
			string = item?.name;
		} else {
			string = originalName + (item?.name ? item?.name : '');
		}

		return string ? string : '';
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
			if (item.id === buttonId && item.disable) {
				return true;
			}
		}
		return false;
	}

	hideById(buttonId: string) {
		for (const item of this.hideButtonById) {
			if (item.id === buttonId && item.hide) {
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
		});
		//const popover = await this.popoverController.create(PopoverPage)
		return this.popover.present();
	}

	public closePopOver() {
		this.popover.dismiss();
	}
}
