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

@Component({
	selector: 'app-register',
	templateUrl: './register.page.html',
	styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {
	registerForm: FormGroup;
	submitted: boolean = false;
	users: RestService;
	newUser = new NewUserObj();
	termSelected: boolean = false;
	policyAccepted: boolean = false;
	showPinEntry: Boolean = false;
	isTelValid: boolean = true;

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
	) {
		this.users = this.restService;
	}

	ngOnInit() {
		this.showPinEntry = false;
		this.newUser.privacyPolicyAccepted = false;
		this.newUser.tAndCAccepted = false;

		this.registerForm = this.formBuilder.group({
			fname: [
				this.newUser.fname,
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			lname: [
				this.newUser.lname,
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],

			idPassport: [
				this.newUser.idPassport,
				Validators.compose([
					Validators.maxLength(13),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			mobileNum: [this.newUser.mobileNum, Validators.compose([Validators.maxLength(13), Validators.required])],
			password: [
				this.newUser.password,
				Validators.compose([
					Validators.maxLength(20),
					Validators.minLength(8),
					Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
					Validators.required,
				]),
			],
			password2: [
				this.newUser.password2,
				Validators.compose([
					Validators.maxLength(20),
					Validators.minLength(8),
					Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$ %^&*-]).{8,}$'),
					Validators.required,
				]),
			],
			councilRegNum: [
				this.newUser.councilRegNum,
				Validators.compose([Validators.maxLength(50)]),
			],
			privacyPolicyAccepted: [
				this.newUser.privacyPolicyAccepted,
				Validators.compose([
					Validators.requiredTrue,
				]),
			],
			tAndCAccepted: [
				this.newUser.tAndCAccepted,
				Validators.compose([
					Validators.requiredTrue,
				]),
			],
		});
		this.logger.log('form', this.registerForm.value);
		this.checkValue();
	}

	onRegister() {
		this.submitted = true;

		this.newUser = this.registerForm.value;
		// this.newUser.roles = ['agent']; // TODO - get roles from database and return id, not name

		this.authService.signup(this.newUser);
	}

	validatePhone(): boolean {
		const phoneNumber = parsePhoneNumber(this.registerForm.controls['mobileNum'].value, 'ZA');
		if (!phoneNumber?.isValid()) return false;

		return true;
	}

	checkValue() {
		this.registerForm.valueChanges.subscribe((regData) => {

			if(regData.mobileNum === null){
				this.isTelValid = false;
				return;
				
			}
			let phoneRegex = /^(\+\d{1,3}[- ]?)?\d{10}$/;
			if(phoneRegex.test(regData.mobileNum['e164Number'])) {
			  this.isTelValid = true;
			} else {
			  this.isTelValid = false;
			}
		});
	}

	async togglePrivacyPolicy() {
		this.togglePP = !this.togglePP;
		// if(!this.togglePP){
		// 	this.togglePP = true;
		// }
		// else{
		// 	this.togglePP = false;
		// }
		this.logger.log('sssssssssss',this.togglePP,this.registerForm.value);
	}

	async toggleTermsandConditions() {
		this.toggleTandCs = !this.toggleTandCs;
		// if(!this.toggleTandCs){
		// 	this.toggleTandCs = true;
		// }
		// else{
		// 	this.toggleTandCs = false;
		// }
		this.logger.log('SSSSSSSSSSSSSSSS', this.toggleTandCs);
	}

	async showTandCs(){

	}


}