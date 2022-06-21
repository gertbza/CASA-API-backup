import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { ProfileService } from '@services/profile.service';

@Component({
	selector: 'app-user-personal-profile',
	templateUrl: './user-personal-profile.component.html',
	styleUrls: ['./user-personal-profile.component.scss'],
})
export class UserPersonalProfileComponent implements OnInit {
	@Input() reloadPageData: boolean;

	userPersonalProfileFrom: FormGroup;
	dataLoaded = false;

	constructor(
		public formBuilder: FormBuilder,
		private logger: LoggerService,
		private validatorsService: ValidatorsService,
		public profileService: ProfileService
	) {
		this.userPersonalProfileFrom = this.formBuilder.group({
			id: [null],
			bloodType: ['', [Validators.required]],
			allergies: ['', [Validators.required, Validators.maxLength(300)]],
			medication: ['', [Validators.required, Validators.maxLength(300)]],
			otherMedicalNotes: ['', [Validators.required, Validators.maxLength(300)]],
			nationalEmergencyNumber: [
				'112',
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
			ambulanceNumber: [
				'082911',
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
			policeNumber: [
				'10111',
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
			localPoliceStationNumber: [
				'',
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
			friendOneName: [
				'',
				[Validators.required, Validators.pattern(validatorsService.REGEX_NAME), Validators.maxLength(30)],
			],
			friendOneNumber: [
				'',
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
			friendTwoName: [
				'',
				[Validators.required, Validators.pattern(validatorsService.REGEX_NAME), Validators.maxLength(30)],
			],
			friendTwoNumber: [
				'',
				[Validators.required, Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(15)],
			],
		});
	}

	ngOnInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.onPageLoad();
			this.dataLoaded = true;
		}
	}

	ionViewWillLeave() {
		this.dataLoaded = false;
	}

	onPageLoad() {
		// load user information on page load
		this.userPersonalProfileFrom.patchValue(this.profileService.getUserProfile);
	}

	async submit() {
		if (this.userPersonalProfileFrom.value.nationalEmergencyNumber === null) {
			this.userPersonalProfileFrom.controls.nationalEmergencyNumber.setValue('112');
		}
		if (this.userPersonalProfileFrom.value.ambulanceNumber === null) {
			this.userPersonalProfileFrom.controls.ambulanceNumber.setValue('082911');
		}
		if (this.userPersonalProfileFrom.value.policeNumber === null) {
			this.userPersonalProfileFrom.controls.policeNumber.setValue('10111');
		}

		this.logger.log(this.userPersonalProfileFrom.value);
		await this.profileService.postPersonalDetails(this.userPersonalProfileFrom.value);
	}
}
