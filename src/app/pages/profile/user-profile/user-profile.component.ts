import { ProfileService } from '@services/profile.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { UserBio } from '@models/user-bio.model';
import { ImageLibraryComponent } from '@pages/event-configuration/image-library/image-library.component';
import { ModalController } from '@ionic/angular';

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
		private logger: LoggerService,
		private validatorsService: ValidatorsService,
		public profileService: ProfileService,
		private modalController: ModalController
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
				'',
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_MOBILE),
					Validators.maxLength(15),
					Validators.minLength(10),
				],
			],
			councilRegNum: ['', [Validators.maxLength(20), Validators.required]],
			email: [
				'',
				[
					Validators.maxLength(50),
					Validators.pattern(this.validatorsService.REGEX_EMAIL),
					Validators.email,
					Validators.required,
				],
			],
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

	async onAvatarUpload() {
		const modalController = await this.modalController.create({
			component: ImageLibraryComponent,
			// cssClass: customClass,
			backdropDismiss: false,
			componentProps: {
				passedBlogId: 0,
			},
		});

		await modalController.present().then((data) => {
			console.log();
		});

		await modalController.onDidDismiss().then((data) => {});
	}

	enterMobile(evt) {
		if (evt.target.value == '') {
			this.userProfileForm.get('mobileNumber').clearValidators();
			this.userProfileForm.get('mobileNumber').updateValueAndValidity();
			this.validateEmail();
			return;
		}
		this.userProfileForm
			.get('mobileNumber')
			.setValidators([
				Validators.required,
				Validators.pattern(this.validatorsService.REGEX_MOBILE),
				Validators.maxLength(15),
				Validators.minLength(10),
			]);
		this.userProfileForm.get('mobileNumber').updateValueAndValidity();
		this.userProfileForm.get('email').clearValidators();
		this.userProfileForm.get('email').updateValueAndValidity();
	}

	enterEmail(evt) {
		if (evt.target.value == '') {
			this.userProfileForm.get('email').clearValidators();
			this.userProfileForm.get('email').updateValueAndValidity();
			return;
		}
		this.validateEmail();
		this.userProfileForm.get('mobileNumber').clearValidators();
		this.userProfileForm.get('mobileNumber').updateValueAndValidity();
	}

	validateEmail() {
		this.userProfileForm
			.get('email')
			.setValidators([
				Validators.maxLength(50),
				Validators.minLength(6),
				Validators.pattern(this.validatorsService.REGEX_EMAIL),
				Validators.email,
				Validators.required,
			]);
		this.userProfileForm.get('email').updateValueAndValidity();
	}
}
