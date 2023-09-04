import { Component, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { GlobalsService } from '../../../services/globals.service';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';
import { ImageService } from '@services/image.service';
import { LoggerService } from '@services/logger.service';
import { PopoverController } from '@ionic/angular';
import { HelpComponent } from '@components/help/help.component';
import { HelpService } from 'app/core/services/help.service';
import { Location } from '@angular/common';

@Component({
	selector: 'app-toolbar',
	templateUrl: './toolbar.component.html',
	styleUrls: ['./toolbar.component.scss'],
})
export class ToolbarComponent implements OnInit {
	@Input() showBackButton: boolean = false;
	@Input() disableNavigationButtons: boolean = false;

	@ViewChild('img', { static: true }) image: ElementRef;
	@ViewChild('newImg', { static: true }) newImage: ElementRef;

	profilePic: string = '';

	showLocation: boolean = false;

	globals: GlobalsService;
	private globalsSubs: Subscription;
	pageTitle: String;
	index: number;
	logoLink: String;

	constructor(
		private globalsService: GlobalsService,
		private router: Router,
		public helpService: HelpService,
		private logger: LoggerService,
		public location: Location
	) {}

	async ngOnInit() {
		this.globals = this.globalsService;

		// var menuSearchString = this.router.url.slice(1, this.router.url.length); // Remove the leading / added by router component
		var menuSearchString = this.router.url;

		if (menuSearchString.includes('?'))
			//checks if the path has additional params the removes them
			menuSearchString = menuSearchString.slice(0, menuSearchString.indexOf('?'));
		var obj = this.globals.allMenuItems.find((o) => o.url === menuSearchString);
		this.logger.log(menuSearchString); // Find the page object

		this.logger.debug('toolbar.component ngOnInit menuSearchString, obj', menuSearchString, obj);
		this.pageTitle = obj.title; // Set title for toolbar
		this.index = obj.helpIndex; // Set helpIndex for toolbar
	}
}
