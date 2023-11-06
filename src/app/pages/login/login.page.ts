import { Component, OnInit } from '@angular/core';
import { AuthService } from '@services/auth.service';
import { MenuController } from '@ionic/angular';
import { UntypedFormGroup, Validators, UntypedFormBuilder } from '@angular/forms';
import { PopupHelper } from '@utils/popup-helper';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { Location } from '@angular/common';
import { ValidatorsService } from 'app/core/services/validators.service';
// import { OnlineStatusService, OnlineStatusType } from 'ngx-online-status';
@Component({
	selector: 'app-login',
	templateUrl: './login.page.html',
	styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
	credentials = {
		idPassport: '',
		password: '',
	};

	loginForm: UntypedFormGroup;
	loginSubmitted: boolean = false;

	user = null;

	globals: GlobalsService;
	public onlineOffline: boolean = navigator.onLine;

	loginSpinner: boolean = false;

	constructor(
		private auth: AuthService,
		private menu: MenuController,
		public formBuilder: UntypedFormBuilder,
		private logger: LoggerService,
		public globalService: GlobalsService,
		public popupHelper: PopupHelper,
		private location: Location,
		private validatorsService: ValidatorsService
	) {}

	ngOnInit() {
		this.globals = this.globalService;

		this.loginForm = this.formBuilder.group({
			idPassport: [
				this.credentials.idPassport,
				Validators.compose([Validators.maxLength(50), Validators.minLength(6), Validators.required]),
			],
			password: [
				this.credentials.password,
				Validators.compose([
					Validators.maxLength(100),
					Validators.minLength(8),
					Validators.required,
					this.validatorsService.passwordStrengthValidator(),
				]),
			],
		});
	}

	ionViewWillEnter() {
		// this is used to reload the page when the user signs Out
		let passedData: any = this.location.getState();
		if (passedData.signOut) {
			// Push a new state to the history stack without the signOut flag
			history.pushState({}, '');
			window.location.reload();
		}
	}

	async onLogin() {
		this.loginSubmitted = true;
		this.loginSpinner = true;

		if (this.loginForm.valid) {
			this.credentials = this.loginForm.value;

			await this.auth.login(this.credentials);
		}

		this.loginSpinner = false;
	}
}
