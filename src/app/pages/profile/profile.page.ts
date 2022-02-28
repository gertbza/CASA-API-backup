import { ProfileService } from '@services/profile.service';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { IonSlides } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';

@Component({
	selector: 'app-profile',
	templateUrl: './profile.page.html',
	styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
	@ViewChild('imageChooser') filePickerRef: ElementRef<HTMLInputElement>;
	@ViewChild('slides') slides: IonSlides;

	indexTracker: number = 0;

	docTypes: any = [];
	skills: any = [];

	reloadPageData = false;
	registeredMBRFlag = true; //TODO - need to check if the user is a registered MBR

	slideOpts = {
		initialSlide: 0,
		slidesPerView: 1,
		speed: 400,
		pagination: {
			el: '.swiper-pagination',
			clickable: true,
			renderBullet: function (index, className) {
				return '<span class="' + className + '">' + (index + 1) + '</span>';
			},
		},
	};

	mySlides: any = [{ title: 'Public Profile' }, { title: 'Personal Information' }];

	constructor(public actionSheetController: ActionSheetController, public profileService: ProfileService) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		// load some data on page load
		// await this.profileService.getMyProfileInfo();
		// await this.profileService.getAllManufacturers();
		// used to refresh page in the components for the tabs
		this.reloadPageData = true;
	}

	ionViewWillLeave() {
		// used to refresh page in the components for the tabs
		this.reloadPageData = false;
		this.profileService.dataLoaded = false;
	}

	getIndex(ev) {
		this.slides.getActiveIndex().then((index: number) => {
			this.indexTracker = index;
		});
	}
}
