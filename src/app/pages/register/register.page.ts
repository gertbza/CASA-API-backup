import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, MenuController, PopoverController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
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
	registerForm: FormGroup;
	successfullySubmitted: boolean = false;
	isTelValid: boolean = false;
	togglePP: Boolean = false;
	toggleTAndCs: Boolean = false;

	mobileNumber: any = null;

	constructor(
		private router: Router,
		public alertController: AlertController,
		private formBuilder: FormBuilder,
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
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			lname: [
				'',
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],

			idPassport: [
				'',
				Validators.compose([
					Validators.minLength(6),
					Validators.maxLength(13),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			email: [null, Validators.compose([Validators.maxLength(50), Validators.email])],
			mobileNum: ['', Validators.compose([Validators.maxLength(50), Validators.required])],
			password: [
				'',
				Validators.compose([
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.required,
					this.validatorsService.passwordStrengthValidator(),
				]),
			],
			password2: [
				'',
				Validators.compose([
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.required,
					this.validatorsService.passwordStrengthValidator(),
				]),
			],
			councilRegNum: ['', Validators.compose([Validators.maxLength(50)])],
			privacyPolicyAccepted: [false, Validators.compose([Validators.requiredTrue])],
			tAndCAccepted: [false, Validators.compose([Validators.requiredTrue])],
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
		this.registerForm.controls.mobileNum.setValue(ev?.e164Number);
		// check if it is valid
		if (ev?.e164Number && ev?.countryCode) {
			this.isTelValid = isValidPhoneNumber(ev?.e164Number, ev?.countryCode);
		} else this.isTelValid = false;
	}
}
