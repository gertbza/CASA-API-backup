import { ProfileService } from '@services/profile.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { NGXLogger } from 'ngx-logger';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { UserBio } from '@models/user-bio.model';

@Component({
	selector: 'app-user-profile',
	templateUrl: './user-profile.component.html',
	styleUrls: ['./user-profile.component.scss'],
})
export class UserProfileComponent implements OnInit {
	@Input() reloadPageData: boolean;
	user: UserBio = {};

	userProfileForm: FormGroup;

	constructor(
		public formBuilder: FormBuilder,
		private logger: NGXLogger,
		private validatorsService: ValidatorsService,
		public profileService: ProfileService
	) {
		this.userProfileForm = this.formBuilder.group({
			id: [null],
			title: ['', [Validators.required]],
			firstName: [
				'',
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			lastName: [
				'',
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			mobileNumber: [
				null,
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			], 
			idPassport: [ 
				'',[
					Validators.maxLength(13), 
					Validators.minLength(6), 
					Validators.required,
				]
			],
			councilRegNum:[
				'',[
					Validators.maxLength(50),  
					Validators.required,
				]
			],
			email: [ 
				'',[
					Validators.maxLength(50),
					Validators.pattern('[^@ \t\r\n]+@[^@ \t\r\n]+.[^@ \t\r\n]+'),
					Validators.email,
					Validators.required,
				]
			]
		});
	}

	ngOnInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.onPageLoad();
		}
	}

	onPageLoad() {
		// load user information on page load
		this.userProfileForm.patchValue(this.profileService.getUserProfile);
	}

	async submit() {
		// this.logger.log(this.userProfileForm.value);
		// post the user information to the server
		await this.profileService.postUserDetails(this.userProfileForm.value);
	}

	async onAvatar(userIndex: number) {
		// let userBio: any = await this.apiService.getBio(userIndex);

		// const popover = await this.popoverController.create({
		// 	component: UserBioComponent,
		// 	componentProps: { user: userBio.user, buttons: { message: true, call: false, book: false } },
		// 	cssClass: 'popover-width-large',
		// 	translucent: true,
		// });

		// await popover.present();
	}
}
