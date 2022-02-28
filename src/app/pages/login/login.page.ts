import { Component, OnInit } from '@angular/core';
import { AuthService } from '@services/auth.service';
import { MenuController } from '@ionic/angular';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { PopupHelper } from '@utils/popup-helper';
import { GlobalsService } from '@services/globals.service';
import { NGXLogger } from 'ngx-logger';
import { Location } from '@angular/common';

@Component({
	selector: 'app-login',
	templateUrl: './login.page.html',
	styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
	credentials = {
		email: '',
		password: '',
	};

	loginForm: FormGroup;
	loginSubmitted: boolean = false;

	user = null;

	globals: GlobalsService;

	constructor(
		private auth: AuthService,
		private menu: MenuController,
		public formBuilder: FormBuilder,
		private logger: NGXLogger,
		public globalService: GlobalsService,
		public popupHelper: PopupHelper,
		private location: Location
	) {}

	ngOnInit() {
		this.globals = this.globalService;

		this.loginForm = this.formBuilder.group({
			email: [
				this.credentials.email,
				Validators.compose([
					Validators.maxLength(50),
					Validators.pattern('[^@ \t\r\n]+@[^@ \t\r\n]+.[^@ \t\r\n]+'),
					Validators.email,
					Validators.required,
				]),
			],
			password: [
				this.credentials.password,
				Validators.compose([
					Validators.maxLength(20),
					Validators.minLength(8),
					Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
					Validators.required,
				]),
			],
		});
	}

	ionViewWillEnter() {
		// this is used to reload the page when the user signs Out
		let passedData: any = this.location.getState();
		if (passedData.signOut) {
			window.location.reload();
		}
	}

	async onLogin() {
		this.loginSubmitted = true;

		if (this.loginForm.valid) {
			this.credentials = this.loginForm.value;

			await this.auth.login(this.credentials);
		}
	}
}
