import { ProfileService } from '@services/profile.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { UserBio } from '@models/user-bio.model';
import { ImageLibraryComponent } from '@pages/event-configuration/image-library/image-library.component';
import { ModalController } from '@ionic/angular';

@Component({
	selector: 'app-profile',
	templateUrl: './profile.page.html',
	styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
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
			title: [{ value: '', disabled: true }, [Validators.required]],
			fname: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			lname: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			mobileNo: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_MOBILE),
					Validators.maxLength(15),
					Validators.minLength(10),
				],
			],
			councilRegistrationNo: [{ value: '', disabled: true }, [Validators.maxLength(20), Validators.required]],
			email: [
				{ value: '', disabled: true },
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

	async ionViewWillEnter() {
		// get user information

		let userInfo = await this.profileService.getMyProfileInfo();
		this.userProfileForm.patchValue(userInfo);
		// load user information on page load
		this.logger.log('My User Info', userInfo);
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
}
