import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavParams, PopoverController } from '@ionic/angular';
import { ValidatorsService } from 'app/core/services/validators.service';
import parsePhoneNumber from 'libphonenumber-js';

@Component({
	selector: 'app-add-member',
	templateUrl: './add-member.component.html',
	styleUrls: ['./add-member.component.scss'],
})
export class AddMemberComponent implements OnInit {
	addMemberForm: FormGroup;
	submitted: boolean = false;
	memberTitles: any;
	isTelValid: boolean = true;

	constructor(
		private popCtrl: PopoverController,
		public navParams: NavParams,
		private formBuilder: FormBuilder,
		private validatorsService: ValidatorsService
	) {
		this.initForm();
	}

	ngOnInit() {
		this.checkValue();
	}

	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	initForm(): void {
		this.addMemberForm = this.formBuilder.group({
			title: [{ value: '', disabled: true }, [Validators.required]],
			fname: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(this.validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			lname: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(this.validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			mobileNo: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(this.validatorsService.REGEX_MOBILE),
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

		this.memberTitles = [
			{
				id: 0,
				value: 'Mr',
			},
			{
				id: 1,
				value: 'Mrs',
			},
		];
	}

	validatePhone(): boolean {
		const phoneNumber = parsePhoneNumber(this.addMemberForm.controls['mobileNum'].value, 'ZA');
		if (!phoneNumber.isValid()) return false;

		return true;
	}

	checkValue() {
		this.addMemberForm.valueChanges.subscribe((regData) => {
			if (regData.mobileNum.length > 9) {
				this.isTelValid = this.validatePhone();
			} else {
				this.isTelValid = false;
			}
		});
	}

	onAdd() {
		this.popCtrl.dismiss({ member: this.addMemberForm.value });
	}
}
