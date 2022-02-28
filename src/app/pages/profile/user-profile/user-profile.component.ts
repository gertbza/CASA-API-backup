import { ProfileService } from '@services/profile.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { NGXLogger } from 'ngx-logger';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges } from '@angular/core';

@Component({
	selector: 'app-user-profile',
	templateUrl: './user-profile.component.html',
	styleUrls: ['./user-profile.component.scss'],
})
export class UserProfileComponent implements OnInit {
	@Input() reloadPageData: boolean;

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
			fullNames: [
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
			telNumber: [
				null,
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
			resAddr: [
				'',
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_ADDRESS),
					Validators.maxLength(150),
					Validators.minLength(5),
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
}
