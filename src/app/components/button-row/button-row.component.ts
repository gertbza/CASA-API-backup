import { NGXLogger } from 'ngx-logger';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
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

	constructor(
		public authGuard: AuthGuard,
		private router: Router,
		private logger: NGXLogger,
		private route: ActivatedRoute
	) {}

	ngOnInit() {}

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
}
