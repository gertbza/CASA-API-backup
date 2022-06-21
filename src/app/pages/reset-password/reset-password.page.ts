import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MenuController, PopoverController } from '@ionic/angular';
import { AuthService } from '@services/auth.service';
import { PopupHelper } from '@utils/popup-helper';
import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-reset-password',
	templateUrl: './reset-password.page.html',
	styleUrls: ['./reset-password.page.scss'],
})
export class ResetPasswordPage implements OnInit {
	emailForm: FormGroup;
	passwordForm: FormGroup;
	submitted: boolean = false;
	showPasswordForm: boolean = false;

	constructor(
		private menu: MenuController,
		public formBuilder: FormBuilder,
		public logger: LoggerService,
		public popoverController: PopoverController,
		public authService: AuthService,
		public popup: PopupHelper,
		public router: Router,
		private validatorsService: ValidatorsService
	) {}

	ngOnInit() {
		this.authService.credentials = {};

		this.submitted = false;
		this.showPasswordForm = false;

		this.emailForm = this.formBuilder.group({
			email: [
				'',
				Validators.compose([
					Validators.maxLength(50),
					Validators.pattern('[^@ \t\r\n]+@[^@ \t\r\n]+.[^@ \t\r\n]+'),
					Validators.email,
					Validators.required,
				]),
			],
		});

		this.passwordForm = this.formBuilder.group(
			{
				password: [
					'',
					Validators.compose([
						Validators.maxLength(20),
						Validators.minLength(8),
						Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
						Validators.required,
					]),
				],
				confirmPassword: [
					'',
					Validators.compose([
						Validators.maxLength(20),
						Validators.minLength(8),
						Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
						Validators.required,
					]),
				],
			},
			{ validators: this.validatorsService.passwordsMatch }
		);
	}

	async onSubmit() {
		if (this.emailForm.valid) {
			this.submitted = true;

			this.authService.credentials.email = this.emailForm.value.email;

			let result: any = await this.authService.getResetPin({
				email: this.authService.credentials.email,
			});

			if (result && result.length === 6) {
				this.showPasswordForm = true;
			}

			this.submitted = false;
		}
	}

	async onReset() {
		// Display loading indicator while waiting for http request to complete
		// await this.popup.showLoading('Loading ...');

		this.submitted = true;

		this.authService.credentials.password = this.passwordForm.value.password;
		this.authService.credentials.confirmPassword = this.passwordForm.value.confirmPassword;

		let result = await this.authService.resetPassword();

		// this.popup.dismissLoading();

		// if (result.status === 200) {
		//   this.popup.showAlert('Success', 'Your password was successfully changed')
		// } else {           // Error message
		//   this.popup.showError('Your password could not be changed');
		// }
	}

	// async getPin() {
	//   this.logger.debug('reset.page getPin');

	//   const popover = await this.popoverController.create({
	//     component: GetPinComponent,
	//     translucent: true
	//   });

	//   popover.onDidDismiss().then(async (dataReturned: any) => {

	//     if (dataReturned.data.code !== undefined && dataReturned.data.code.length === 6) {
	//       this.logger.debug('register.page getPin ', dataReturned.data.code);

	//       try {
	//         let result: any = await this.authService.getResetPin(this.credentials.email, dataReturned.data.code);

	//         if (result) {
	//           // Welcome user
	//           this.popup.showAlert('Congratulations', result.message);

	//           this.router.navigate(['login'])
	//         }
	//       } catch (err) {
	//         this.popup.showError(err)
	//       }
	//     }

	//   });

	//   await popover.present();

	// }
}
