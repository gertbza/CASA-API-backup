import { Platform, MenuController, PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';
// import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { BehaviorSubject, lastValueFrom, Observable } from 'rxjs';
// import { take, map, switchMap, tap, catchError } from 'rxjs/operators';
import { JwtHelperService } from '@auth0/angular-jwt';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
// import { stringify } from 'querystring';
// import * as moment from 'moment';
import { GlobalsService } from './globals.service';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { NewUserObj } from '@models/newUserObj.model';
import { GetPinComponent } from '@components/get-pin/get-pin.component';
import { StorageService } from 'app/core/services/storage.service';
import { Location } from '@angular/common';
// import { NotificationsService } from 'app/core/services/notifications.service';
// import { Device } from '@ionic-native/device/ngx';

const helper = new JwtHelperService();
const TOKEN_KEY = 'jwt-token';
const USER_KEY = 'user';

@Injectable({
	providedIn: 'root',
})
export class AuthService {
	public user: Observable<any>;
	public userData = new BehaviorSubject(null);

	constructor(
		private location: Location,
		private storageService: StorageService,
		private http: HttpClient,
		private router: Router,
		private globals: GlobalsService,
		private popup: PopupHelper,
		private menu: MenuController,
		private logger: LoggerService,
		private popoverController: PopoverController // private notificationsService: NotificationsService
	) {}

	async loginStillValid() {
		try {
			await this.storageService.init();
			let oldUser: any = await this.loadStoredToken();

			if (oldUser) {
				if (Math.floor(Date.now() / 1000) < oldUser.exp) {
					this.logger.debug(
						'auth.service loginStillValid, token expires on ',
						new Date(oldUser.exp * 1000).toISOString()
					);
					this.globals.configData.authenticated = true;
					await this.getUserFromStorageService();

					this.globals.updateGlobals(this.globals);
					this.logger.debug('auth.service loginStillValid globals.configData', this.globals.configData);

					// get the user rights and set the menu and tab options
					await this.getUserPermissions();
					// this.setMenuRights();

					// // if the page is reloaded on the login in page for example and the login token is still valid then it will route to the home page
					this.logger.info(
						'auth.service - URL on load',
						this.router.url,
						window.location.href,
						this.location.path()
					);

					if (!this.location.path().includes('/app/tabs/')) {
						this.router.navigateByUrl(this.returnHomeURL());
					}
				} else {
					// await this.storageService.clear();
					this.storageService.remove('jwt-token');
					this.storageService.remove('user-10');
					this.storageService.remove('userId');
					this.storageService.remove('user');
					this.logger.debug('Token removed from storageService');
					this.globals.configData.authenticated = false;
					this.globals.updateGlobals(this.globals);

					this.router.navigateByUrl('/');
					this.userData.next(null);
					//   this.popup.dismissLoading();
					return;
				}
			} else {
				this.logger.debug('auth.service loginStillValid no stored user ');
				this.router.navigateByUrl('/');
			}
		} catch (err) {
			this.logger.debug('auth.service loginStillValid, error ', err);
			this.router.navigateByUrl('/');
		}
	}

	async getUserPermissions() {
		try {
			const sendUrl = this.globals.baseUrl + '/auth/user-rights';
			let tmp: any = await lastValueFrom(
				this.http.get(sendUrl)
			);
			
			let results = [
				{
					"id": 1,
					"index": "1",
					"name": "menuMessages"
				},
				{
					"id": 2,
					"index": "2",
					"name": "menuEvents"
				},	
				{
					"id": 3,
					"index": "3",
					"name": "menuStore"
				},
				{
					"id": 4,
					"index": "4",
					"name": "menuMembers"
				},
				{
					"id": 5,
					"index": "5",
					"name": "menuProfile"
				},
				{
					"id": 6,
					"index": "2a",
					"name": "performCreateEvent"
				},
				{
					"id": 7,
					"index": "2b",
					"name": "performCreateEvent"
				},
				{
					"id": 8,
					"index": "2c",
					"name": "performRegisterRsvp"
				},
				{
					"id": 9,
					"index": "2d",
					"name": "performAttendance"
				},
				{
					"id": 10,
					"index": "2e",
					"name": "performMaterialDownload"
				},
				{
					"id": 11,
					"index": "2f",
					"name": "performCpdCertificate"
				},
				{
					"id": 12,
					"index": "3a",
					"name": "performItemDelete"
				},
				{
					"id": 13,
					"index": "3b",
					"name": "performItemAdd"
				},
				{
					"id": 14,
					"index": "3c",
					"name": "performItemEdit"
				},
				{
					"id": 15,
					"index": "3d",
					"name": "performItemCopy"
				},
				{
					"id": 16,
					"index": "3e",
					"name": "performCreateCategory"
				},
				// {
				// 	"id": 17,
				// 	"index": "4a",
				// 	"name": "performBulkMemberUpload"
				// }
			]
			this.globals.configData.userRights = results;
			// this.logger.log('User Rights', this.globals.configData.userRights);
			this.globals.updateGlobals(this.globals);
		} catch (e) {
			this.logger.debug('getUserPermissions error', e);
		}
	}

	// setMenuRights() {
	// 	if (this.globals.configData.userRights && this.userData) {
	// 		this.globals.userMenu.forEach((menuItem) => {
	// 			// Find user rights from index and userRights array
	// 			const rights: any = this.globals.configData.userRights.find((el) => el.index == menuItem.index);
	// 			const user: any = this.userData.getValue();

	// 			menuItem.allowed = false;

	// 			if (rights) {
	// 				// Check if user role allows access to this page
	// 				let userRights = rights.rights.split(',');

	// 				for (let i = 0; i < user.roles.length; i++) {
	// 					if (userRights[user.roles[i].id - 1] == 1) {
	// 						menuItem.allowed = true;
	// 						return true;
	// 					}
	// 				}
	// 			}
	// 			this.logger.debug('auth.service.setMenuRights menu', menuItem);
	// 		});
	// 		this.logger.debug('auth.service.setMenuRights userMenu', this.globals.userMenu);
	// 	}
	// 	this.globals.updateGlobals(this.globals);
	// }

	// setMenu() {
	// 	this.globals.userMenu.forEach(menu => {

	// 	})
	// }

	// setTab() {

	// }

	async loadStoredToken() {
		try {
			let token: any = await this.storageService.get(TOKEN_KEY);
			if (token) {
				let decoded = helper.decodeToken(token);
				this.userData.next(decoded);
				return decoded;
			} else {
				return null;
			}
		} catch (err) {
			this.logger.debug('auth.service loadStoredToken error ', err);
		}
	}

	async getUserFromStorageService() {
		// TODO - Everyone is using the globals token. This may be a problem when the app is closed by Android/iOS. Refactor to use persistent storageService
		let token: any = await this.storageService.get(TOKEN_KEY);
		//* The line above initially did not work, therefore, ionic storage was used in the mean time; I fixed the storageService to return the values from the functions and now it works!
		// let token: any = await this.storage.get(TOKEN_KEY);
		this.logger.log('Auth.service - 163');
		this.logger.log('Token from storage:', token);
		// this.logger.log("Token from storage:", token_)
		if (token) {
			let user: any = await this.storageService.get('user');

			this.globals.configData.tokenKey = token;
			this.globals.configData.userName = user.fname;
			this.globals.configData.surname = user.lname;
			this.globals.configData.userId = user.id;
			this.globals.configData.userRoles = user.roles;

			this.globals.updateGlobals(this.globals);
		}
	}

	async login(credentials: { idPassport: string; password: string }) {
		// await this.popup.showLoading('Loading...');

		if (this.globals.deviceInfo) {
			credentials = { ...credentials, ...this.globals.deviceInfo };
		}

		const sendUrl = this.globals.baseUrl + '/auth/signin';

		try {
			let res: any = await this.http.post(sendUrl, credentials).toPromise();

			if (res.accessToken) {
				let decoded = helper.decodeToken(res.accessToken);
				this.userData.next(decoded);
				// TODO - Centralize persistent storageService of token and user information

				this.logger.log('Auth.service - 195');
				this.logger.log('res.accessToken from sign in POST', res.accessToken);

				await this.storageService.set(TOKEN_KEY, res.accessToken); //!I think the problem is in storageService; refer line 163
				this.logger.log('Token stored to local storageService');
				this.logger.debug('Token stored to local storageService');

				// Get user data from JWT token
				this.user = await this.getUser();
				await this.storageService.set('user', this.user);
				this.logger.log('User retrieved from local storageService');
				this.logger.debug('User retrieved from local storageService');

				this.getUserFromStorageService();

				// used to submit extra user and device information to the logger DB
				let body = {
					remoteName: this.globals.configData.appName,
					remoteVersion: this.globals.deviceInfo?.appVersion,
					remoteDeviceDateTimeUTC: new Date().toISOString(),
					remoteDeviceIdentifier: this.globals.deviceInfo?.uuid,
					remoteDeviceModel: this.globals.deviceInfo?.model,
					remoteDevicePlatform: this.globals.deviceInfo?.platform,
					remoteDeviceOperatingSystem: this.globals.deviceInfo?.operatingSystem,
					RemoteUser: this.globals.configData?.userId,
					APIDateTimeUTC: '', //This is filled on the server
					logMessage: 'Login Function - Device Info',
				};
				this.logger.postLogger([body], 'deviceInformation');

				// await this.popup.dismissLoading();
				this.globals.configData.authenticated = true;
				this.globals.updateGlobals(this.globals);

				// PWA Push - request permission from user
				// await this.notificationsService.requestPermission();

				// get the user rights and set the menu and tab options
				// await this.getUserPermissions();
				// this.setMenuRights();

				this.router.navigateByUrl(this.returnHomeURL());

				return true;
			}
		} catch (err) {
			this.logger.debug('auth.service login error', err);
			//   await this.popup.dismissLoading();
			this.logger.log(err);
			await this.popup.showError(err.message);
			return false;
		}
	}

	async signup(newUser: NewUserObj) {
		// await this.popup.showLoading('Loading...');

		const sendUrl = this.globals.baseUrl + '/auth/signup';

		try {
			let result: any = await this.http.post(sendUrl, newUser, { observe: 'response' }).toPromise();
			this.logger.debug('auth.service signup result', result);

			//   await this.popup.dismissLoading();

			if (result.status === 200) {
				this.getPinPopup(newUser);
			} else throw result.message;
		} catch (err) {
			this.logger.debug('auth.service signup error', err);

			//   await this.popup.dismissLoading();
			await this.popup.showError(err.message);
		}
	}

	async completeSignup(email: String, code: String) {
		try {
			if (code !== undefined && code.length === 6) {
				this.logger.debug('auth.service completeSignup code entered', code);

				let sendUrl = this.globals.baseUrl + '/auth/complete-signup';
				let payload = {
					email: email,
					pin: code,
				};

				let result: any = await this.http.post(sendUrl, payload).toPromise();

				if (result.id > 0) {
					// Welcome user
					this.popup.showAlert('Congratulations', result.message);

					this.router.navigate(['login']);
				} else throw result.message;
			}
		} catch (err) {
			this.popup.showError(err.message);
			this.router.navigate(['login']);
			// TODO - Interim, not very elegant solution. Allow re-entry of PIN. Fix before launch when registrations are allowed.
			// TODO - Also allow to request a new PIN
		}
	}

	async getResetPin(credentials: any): Promise<any> {
		// await this.popup.showLoading('Loading ...');

		const sendUrl = this.globals.baseUrl + '/auth/get-reset-pin';

		try {
			let result = await this.http.post(sendUrl, credentials, { observe: 'response' }).toPromise();

			if (result.status === 200) {
				let code: any = await this.getPinPopup();
				if (code && code.length === 6) {
					return Promise.resolve(code);
				} else return Promise.reject();
			} else return Promise.reject();

			// this.logger.debug('auth.service getResetPin result', result);
			// return result;
		} catch (err) {
			this.logger.debug('auth.service getResetPin error', err);
			this.popup.showError(err.message);
			return Promise.reject();
		}
	}

	async resetPassword(credentials) {
		try {
			this.logger.debug('auth.service completeSignup code entered');

			const sendUrl = this.globals.baseUrl + '/auth/reset-password';

			let result = await this.http.post(sendUrl, credentials, { observe: 'response' }).toPromise();

			if (result.status === 200) {
				this.popup.showToast('Password successfully changed', 'success');
				this.router.navigateByUrl('login');
			}
			this.logger.debug('auth.service resetPassword result', result);
		} catch (err) {
			this.logger.debug('auth.service resetPassword error', err);
			this.popup.showError(err.message);
		}
	}

	getUser() {
		let user = this.userData.getValue();
		this.logger.debug('GetUser', user);

		return user;
	}

	logout() {
		this.logger.debug('Logout');
		// TODO - Clear all information from persistent storageService
		this.storageService.clear().then(() => {
			this.logger.debug('Token removed from storageService');
			this.globals.configData.authenticated = false;
			this.globals.updateGlobals(this.globals);

			this.userData.next(null);

			this.router.navigate(['/login'], { replaceUrl: true, state: { signOut: true } });
		});
	}

	async getPinPopup(newUser?: NewUserObj) {
		this.logger.debug('auth.service getPinPopup');

		const popover = await this.popoverController.create({
			component: GetPinComponent,
			translucent: true,
		});

		await popover.present();

		const data: any = await popover.onDidDismiss();
		this.logger.debug('auth.service getPinPopup data returned', data);

		if (newUser && newUser.email) {
			this.completeSignup(newUser.email, data.data.code);
		} else return data.data.code;
	}

	returnHomeURL() {
		for (const item of this.globals.allMenuItems) {
			if (item.homePage === true) {
				return item.url;
			}
		}
		this.logger.log('Error: No home address set in global menus');
		return '/app/tabs/messages';
	}
}
