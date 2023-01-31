import { Component, OnInit } from '@angular/core';
import { RestService } from '@services/rest.service';
import { Router } from '@angular/router';
import { AlertController, MenuController, PopoverController } from '@ionic/angular';
import { catchError, finalize, map } from 'rxjs/operators';
import { NewUserObj } from '@models/newUserObj.model';
import { PopupHelper } from '@utils/popup-helper';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LoggerService } from '@services/logger.service';
import { AuthService } from '@services/auth.service';
import parsePhoneNumber from 'libphonenumber-js';
import { GetPinComponent } from '@components/get-pin/get-pin.component';

@Component({
	selector: 'app-register',
	templateUrl: './register.page.html',
	styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
	registerForm: FormGroup;
	successfullySubmitted: boolean = false;

	togglePP: Boolean = false;
	toggleTandCs: Boolean = false;

	// TODO - Split messages and users services

	constructor(
		private restService: RestService,
		private popup: PopupHelper,
		private router: Router,
		public alertController: AlertController,
		private formBuilder: FormBuilder,
		private logger: LoggerService,
		private popoverController: PopoverController,
		private authService: AuthService,
		private menu: MenuController
	) {}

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
			mobileNum: ['', Validators.compose([Validators.maxLength(13), Validators.required])],
			password: [
				'',
				Validators.compose([
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
					Validators.required,
				]),
			],
			password2: [
				'',
				Validators.compose([
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
					Validators.required,
				]),
			],
			councilRegNum: ['', Validators.compose([Validators.maxLength(50)])],
			privacyPolicyAccepted: [false, Validators.compose([Validators.requiredTrue])],
			tAndCAccepted: [false, Validators.compose([Validators.requiredTrue])],
		});
		this.validatePhone();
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
		this.toggleTandCs = !this.toggleTandCs;
	}

	validatePhone() {
		if (this.registerForm.controls['mobileNum'].value === null) {
			this.isTelValid = false;
			return this.isTelValid;
		}

		if (
			this.registerForm.controls['mobileNum'].value !== null &&
			Number(this.registerForm.controls['mobileNum'].value['number']) < 2
		) {
			this.isTelValid = false;
			return this.isTelValid;
		}

		if (
			this.registerForm.controls['mobileNum'].value !== null &&
			this.registerForm.controls.mobileNum.value['number'] &&
			this.registerForm.controls.mobileNum.value['nationalNumber']
		) {
			this.registerForm.valueChanges.subscribe((regData) => {
				if (regData.mobileNum !== null) {
					let parsedPhoneNumber = parsePhoneNumber(
						regData.mobileNum['nationalNumber'],
						regData.mobileNum['countryCode']
					);

					if (parsedPhoneNumber) {
						this.isTelValid = parsedPhoneNumber.isValid();
						return this.isTelValid;
					}
				} else {
					this.isTelValid = false;
					return this.isTelValid;
				}
			});
		} else {
			this.isTelValid = false;
			return this.isTelValid;
		}
	}
}
