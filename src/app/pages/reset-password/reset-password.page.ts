import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { AuthService } from '@services/auth.service';
import { PopupHelper } from '@utils/popup-helper';
import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { GetPinComponent } from '@components/get-pin/get-pin.component';

@Component({
	selector: 'app-reset-password',
	templateUrl: './reset-password.page.html',
	styleUrls: ['./reset-password.page.scss'],
})
export class ResetPasswordPage implements OnInit {
	resetForm: FormGroup;
	passwordForm: FormGroup;
	showPasswordForm: boolean = false;
	successfullySubmittedOTPReset: boolean = false;

	constructor(
		public formBuilder: FormBuilder,
		public logger: LoggerService,
		public popoverController: PopoverController,
		public authService: AuthService,
		public popup: PopupHelper,
		public router: Router,
		private validatorsService: ValidatorsService
	) {}

	ngOnInit() {
		this.showPasswordForm = false;

		this.resetForm = this.formBuilder.group({
			idPassport: [
				'',
				[
					Validators.maxLength(13),
					Validators.minLength(6),
					Validators.pattern(this.validatorsService.REGEX_NAME),
					Validators.required,
				],
			],
			pin: [null, []],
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

	ionViewWillEnter() {
		this.showPasswordForm = false;
		this.successfullySubmittedOTPReset = false;
	}

	async onSubmit() {
		if (this.resetForm.valid) {
			await this.authService.getResetPin(this.resetForm.value.idPassport);
			this.successfullySubmittedOTPReset = true;
			this.getPinPopup();
		}
	}

	async getPinPopup() {
		// open pin entry popover
		const popover = await this.popoverController.create({
			component: GetPinComponent,
			componentProps: { idPassport: this.resetForm.value.idPassport },
			translucent: true,
		});

		await popover.present();
		let result: { data?: { code: string } } = await popover.onDidDismiss();

		if (!result.data?.code || result.data?.code?.length != 6) return;

		// save the pin
		this.resetForm.controls.pin.setValue(result.data?.code);
		this.resetForm.disable();
		// show reset password field
		this.showPasswordForm = true;
	}

	async onReset() {
		let result = await this.authService.resetPassword({ ...this.resetForm.value, ...this.passwordForm.value });
	}
}
