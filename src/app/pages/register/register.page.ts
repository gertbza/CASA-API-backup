import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, MenuController, PopoverController } from '@ionic/angular';
import { AbstractControl, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { LoggerService } from '@services/logger.service';
import { AuthService } from '@services/auth.service';
import { isValidPhoneNumber } from 'libphonenumber-js';
import { GetPinComponent } from '@components/get-pin/get-pin.component';
import { ValidatorsService } from 'app/core/services/validators.service';

@Component({
	selector: 'app-register',
	templateUrl: './register.page.html',
	styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
	registerForm: UntypedFormGroup;
	successfullySubmitted: boolean = false;
	isTelValid: boolean = false;
	togglePP: Boolean = false;
	toggleTAndCs: Boolean = false;

	mobileNumber: any = null;

	constructor(
		private router: Router,
		public alertController: AlertController,
		private formBuilder: UntypedFormBuilder,
		private logger: LoggerService,
		private popoverController: PopoverController,
		private authService: AuthService,
		private validatorsService: ValidatorsService
	) {}

	ionViewWillEnter() {
		//  reset values
		this.successfullySubmitted = false;
		this.isTelValid = false;
		this.togglePP = false;
		this.toggleTAndCs = false;
	}

	ngOnInit() {
		this.registerForm = this.formBuilder.group({
			fname: [
				'',
				[Validators.maxLength(30), Validators.pattern(this.validatorsService.REGEX_NAME), Validators.required],
			],
			lname: [
				'',
				[Validators.maxLength(30), Validators.pattern(this.validatorsService.REGEX_NAME), Validators.required],
			],

			idPassport: [
				'',
				[
					Validators.minLength(6),
					Validators.maxLength(50),
					Validators.pattern(this.validatorsService.REGEX_NAME),
					Validators.required,
				],
			],
			email: [null, [Validators.maxLength(50), Validators.email]],
			mobileNo: ['', [Validators.maxLength(50), Validators.required]],
			preferredCommunication: ['mobileNo', [Validators.maxLength(20), Validators.required]],
			password: [
				'',
				[
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.required,
					this.validatorsService.passwordStrengthValidator(),
				],
			],
			password2: [
				'',
				[
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.required,
					this.validatorsService.passwordStrengthValidator(),
				],
			],
			councilRegistrationNo: ['', [Validators.maxLength(50)]],
			privacyPolicyAccepted: [false, [Validators.requiredTrue]],
			tAndCAccepted: [false, [Validators.requiredTrue]],
		});
	}

	async onRegister() {
		await this.authService.signup(this.registerForm.value);
		this.registerForm.disable();
		this.successfullySubmitted = true;
		this.getPinPopup();
	}

	async getPinPopup() {
		// open pin entry popover
		const popover = await this.popoverController.create({
			component: GetPinComponent,
			componentProps: { idPassport: this.registerForm.value.idPassport },
			translucent: true,
		});

		await popover.present();
		let result = await popover.onDidDismiss();

		if (!result.data?.code) return;

		// check/complete signup
		await this.authService.completeSignup(this.registerForm.value.idPassport, result.data.code);
		// navigate to login
		this.router.navigate(['/login']);
	}

	async resendOTP() {
		this.authService.getResetPin(this.registerForm.value.idPassport);
	}

	async togglePrivacyPolicy() {
		this.togglePP = !this.togglePP;
	}

	async toggleTermsAndConditions() {
		this.toggleTAndCs = !this.toggleTAndCs;
	}

	validatePhone(ev) {
		// set mobile number
		this.registerForm.controls.mobileNo.setValue(ev?.e164Number ? ev?.e164Number : null);
		if (ev?.e164Number) {
			this.registerForm.controls.mobileNo.markAsTouched();
		}

		// check if it is valid
		if (ev?.e164Number && ev?.countryCode) {
			this.isTelValid = isValidPhoneNumber(ev?.e164Number, ev?.countryCode);
		} else this.isTelValid = false;
	}

	preferredCommunicationChanged(ev) {
		if (ev?.detail?.value === 'mobileNo') {
			// correct mobileNo
			this.registerForm.controls.mobileNo.addValidators(Validators.required);
			this.registerForm.controls.mobileNo.updateValueAndValidity();

			// correct email
			this.registerForm.controls.email.removeValidators(Validators.required);
			this.registerForm.controls.email.updateValueAndValidity();
		} else if (ev?.detail?.value === 'email') {
			// correct mobileNo
			this.registerForm.controls.mobileNo.removeValidators(Validators.required);
			this.registerForm.controls.mobileNo.updateValueAndValidity();

			// correct email
			this.registerForm.controls.email.addValidators(Validators.required);
			this.registerForm.controls.email.updateValueAndValidity();
		}
	}

	checkIfFieldIsRequired(formControl: UntypedFormControl | AbstractControl) {
		return formControl.hasValidator(Validators.required);
	}
}
