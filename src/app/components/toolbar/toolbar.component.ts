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
	@Input() navPath: string = null;
	@Input() disableNavigationButtons: boolean = false;

	@ViewChild('img', { static: true }) image: ElementRef;
	@ViewChild('newImg', { static: true }) newImage: ElementRef;

	private apiUrl: string;

	profilePic: string = '';

	showLocation: boolean = false;
	intervalTimer;

	userProfile = {
		myphoto: '',
		// myphoto: "../../assets/1x1.png"
	};

	previousUrl: string;
	currentUrl: string;

	globals: GlobalsService;
	private globalsSubs: Subscription;
	pageTitle: String;
	index: number;
	logoLink: String;

	constructor(
		private globalsService: GlobalsService,
		private router: Router,
		private _api: ApiGatewayService,
		private imageService: ImageService,
		private popoverController: PopoverController,
		public helpService: HelpService,
		private logger: LoggerService,
		public location: Location
	) {
		this.apiUrl = globalsService.baseUrl;

		// Set navPath to previous URL for back button (if required)
		this.globalsService.previousUrl.subscribe((url) => {
			this.navPath = url;
			this.logger.debug('toolbar navPath (previousUrl)', this.navPath);
		});
	}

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
		this.index = obj.helpIndex; // Set title for toolbar

		// TODO - Get from file or storage
		// await this._api.getProfilePic().subscribe(res => {
		//   this.createImageFromBlob(res);
		// })

		// this.profilePic = await this.imageService.getImage();
		// this.logger.debug('Toolbar onInit profilePic', this.profilePic)
	}

	// ngAfterViewChecked() {
	//   ionViewDidEnter() {

	// }

	// TODO - make DRY - too many copies of this floating around OR remove if getting from file/storage
	createImageFromBlob(image: Blob) {
		let reader = new FileReader();
		reader.addEventListener(
			'load',
			() => {
				this.userProfile.myphoto =
					'data:image/jpg;base64' + reader.result.toString().substring(reader.result.toString().indexOf(','));
				this.logger.debug('Toolbar createImageFromBlob', this.userProfile.myphoto);
			},
			false
		);

		if (image) {
			reader.readAsDataURL(image);
		}
	}

	onLocation() {
		this.router.navigateByUrl('/app/tabs/availability');
	}

	myProfile() {
		this.router.navigateByUrl('/app/tabs/profile');
	}

	measureMe() {
		this.router.navigateByUrl('/app/tabs/new-quote');
	}
}
