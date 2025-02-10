import { MenuController, PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';
import { BehaviorSubject, lastValueFrom, Observable } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { GlobalsService } from './globals.service';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { NewUserObj } from '@models/newUserObj.model';
import { StorageService } from 'app/core/services/storage.service';
import { Location } from '@angular/common';
import { NotificationsService } from './notifications.service';

const helper = new JwtHelperService();
const TOKEN_KEY = 'jwt-token';
const USER_KEY = 'user';

interface permissionsType {
	id: number;
	index: string;
	name: string;
	description: string;
}

interface resetPasswordType {
	idPassport: string;
	pin: string;
	password: string;
	confirmPassword: string;
}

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
		private popupHelper: PopupHelper,
		private menu: MenuController,
		private logger: LoggerService,
		private notificationsService: NotificationsService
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

					// get the user permissions
					await this.getUserPermissions();

					// // if the page is reloaded on the login in page for example and the login token is still valid then it will route to the home page
					this.logger.info(
						'auth.service - URL on load',
						this.router.url,
						window.location.href,
						this.location.path()
					);

					if (
						!this.location.path().includes('/app/tabs/') &&
						!this.location.path().includes('/privacy') &&
						!this.location.path().includes('/support')
					) {
						this.router.navigateByUrl(this.returnHomeURL());
					}
				} else {
					return this.logout();
				}
			} else {
				this.logger.debug('auth.service loginStillValid no stored user ');
			}

			this.handleCustomHashURL();
		} catch (err) {
			this.logger.debug('auth.service loginStillValid, error ', err);
		}
	}

	async getUserPermissions() {
		try {
			const sendUrl = this.globals.baseUrl + '/dyn/user-permissions';
			let { results } = await lastValueFrom(this.http.get<{ results: permissionsType[] }>(sendUrl));

			this.globals.userPermissions.next(results);
			this.storageService.set('userPermissions', results);
		} catch (e) {
			this.logger.debug('getUserPermissions error', e);
		}
	}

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
		// await this.popupHelper.showLoading('Loading...');

		if (this.globals.deviceInfo) {
			credentials = { ...credentials, ...this.globals.deviceInfo };
		}

		const sendUrl = this.globals.baseUrl + '/auth/signin';

		try {
			// used to submit extra user and device information to the logger DB/login email
			let body = {
				idPassport: credentials.idPassport,
				password: credentials.password,
				remoteName: this.globals.configData.appName,
				remoteVersion: this.globals.deviceInfo?.appVersion,
				remoteDeviceDateTimeUTC: new Date().toISOString(),
				// remoteDeviceIdentifier: this.globals.deviceInfo?.identifier,
				remoteDeviceModel: this.globals.deviceInfo?.model,
				remoteDevicePlatform: this.globals.deviceInfo?.platform,
				remoteDeviceOperatingSystem: this.globals.deviceInfo?.operatingSystem,
				RemoteUser: this.globals.configData?.userId,
				APIDateTimeUTC: '', //This is filled on the server
				logMessage: 'Login Function - Device Info',
			};
			let res: any = await this.http.post(sendUrl, body).toPromise(); //Send to auth URL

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

				await this.getUserFromStorageService();

				// used to submit extra user and device information to the logger DB
				// let body = {
				// 	remoteName: this.globals.configData.appName,
				// 	remoteVersion: this.globals.deviceInfo?.appVersion,
				// 	remoteDeviceDateTimeUTC: new Date().toISOString(),
				// 	// remoteDeviceIdentifier: this.globals.deviceInfo?.identifier,
				// 	remoteDeviceModel: this.globals.deviceInfo?.model,
				// 	remoteDevicePlatform: this.globals.deviceInfo?.platform,
				// 	remoteDeviceOperatingSystem: this.globals.deviceInfo?.operatingSystem,
				// 	RemoteUser: this.globals.configData?.userId,
				// 	APIDateTimeUTC: '', //This is filled on the server
				// 	logMessage: 'Login Function - Device Info',
				// };

				body.idPassport = this.globals.configData.userName + ' ' + this.globals.configData.surname; // CHange idPAssport to user name, surname
				delete body.password; // delete password from logging payload

				this.logger.postLogger([body], 'deviceInformation');

				// await this.popupHelper.dismissLoading();
				this.globals.configData.authenticated = true;
				this.globals.updateGlobals(this.globals);

				// register device for push notifications
				this.notificationsService.registerDeviceForPushNotification(false);

				// get the user Permissions and set the menu and tab options
				await this.getUserPermissions();
				// this.setMenuRights();

				this.router.navigateByUrl(this.returnHomeURL());

				return true;
			}
		} catch (err: any) {
			this.logger.debug('auth.service login error', err);
			//   await this.popupHelper.dismissLoading();
			this.logger.log(err);
			let errorMessage = 'Failed to log user in.';
			if (err?.error?.message) errorMessage = err?.error?.message;
			await this.popupHelper.showError(errorMessage);
			return false;
		}
	}

	async signup(newUser: NewUserObj) {
		try {
			const sendUrl = this.globals.baseUrl + '/auth/signup';

			let result = await lastValueFrom(this.http.post<{ message: string }>(sendUrl, newUser));
			this.logger.debug('auth.service signup result', result);
			this.popupHelper.showToast(result.message, 'success');
		} catch (err) {
			this.logger.debug('auth.service signup error', err);

			await this.popupHelper.showError(err.error?.message);
			throw err;
		}
	}

	async completeSignup(idPassport: String, code: String) {
		try {
			this.logger.debug('auth.service completeSignup code entered', code);

			let sendUrl = this.globals.baseUrl + '/auth/complete-signup';
			let payload = {
				idPassport: idPassport,
				pin: code,
			};

			let result: any = await lastValueFrom(this.http.post<{ id: number; message: string }>(sendUrl, payload));

			this.popupHelper.showAlert('Congratulations', result?.message);
		} catch (err) {
			if (Array.isArray(err?.errors)) {
				this.popupHelper.showError(err?.errors[0]?.msg);
			} else {
				this.popupHelper.showError(err?.error?.message);
			}

			throw err;
		}
	}

	async getResetPin(idPassport: string): Promise<any> {
		try {
			let sendUrl = this.globals.baseUrl + '/auth/get-new-otp-pin';
			let result = await lastValueFrom(this.http.post<{ message: string }>(sendUrl, { idPassport: idPassport }));

			this.popupHelper.showToast(result.message, 'success');
		} catch (err) {
			this.logger.debug('auth.service getResetPin error', err);
			this.popupHelper.showError(err.error?.message);

			throw err;
		}
	}

	async resetPassword(userData: resetPasswordType) {
		try {
			const sendUrl = this.globals.baseUrl + '/auth/reset-password';

			let result = await lastValueFrom(this.http.post(sendUrl, userData, { observe: 'response' }));

			if (result.status === 200) {
				this.popupHelper.showToast('Password successfully changed', 'success');
				this.router.navigateByUrl('login');
			}
			this.logger.debug('auth.service resetPassword result', result);
		} catch (err) {
			this.logger.debug('auth.service resetPassword error', err);
			this.popupHelper.showError(err.error?.message);
		}
	}

	getUser() {
		let user = this.userData.getValue();
		this.logger.debug('GetUser', user);

		return user;
	}

	logout() {
		this.logger.debug('Logout');
		// Clear all information from persistent storageService
		this.storageService.clear().then(() => {
			this.logger.debug('Token removed from storageService');
			this.globals.configData.authenticated = false;
			this.globals.updateGlobals(this.globals);

			this.userData.next(null);

			this.router.navigate(['/login'], { replaceUrl: true, state: { signOut: true } });
		});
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

	// Used to get pass the 404 issue that is presented when trying submit URLS to Google or Apple. It can do this by adding a # in the URL
	handleCustomHashURL() {
		let hashURL = window.location.hash;
		this.logger.debug('auth.service handleCustomHashURL', hashURL);

		if (hashURL.includes('support')) {
			this.router.navigateByUrl('/support');
		} else if (hashURL.includes('privacy')) {
			this.router.navigateByUrl('/privacy');
		}
	}
}
