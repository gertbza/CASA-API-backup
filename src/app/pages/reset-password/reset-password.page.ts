import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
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
	resetForm: FormGroup;
	passwordForm: FormGroup;
	submitted: boolean = false;
	showPasswordForm: boolean = false;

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
		this.submitted = false;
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
		});

		this.passwordForm = this.formBuilder.group(
			{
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
		if (this.resetForm.valid) {
			this.submitted = true;

			let result: any = await this.authService.getResetPin(this.resetForm.value);

			if (result && result.length === 6) {
				this.passwordForm.patchValue({ idPassport: this.resetForm.value.idPassport, pin: result });
				this.showPasswordForm = true;
			}

			this.submitted = false;
		}
	}

	async onReset() {
		// Display loading indicator while waiting for http request to complete
		// await this.popup.showLoading('Loading ...');

		this.submitted = true;

		let credentials: any = {
			idPassport: '',
			pin: '',
			password: '',
			confirmPassword: '',
		};

		let result = await this.authService.resetPassword(this.passwordForm.value);
	}
}
