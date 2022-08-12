import { PopupHelper } from '@utils/popup-helper';
import { Component, HostListener } from '@angular/core';

import { Platform, MenuController } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';

import { Router, NavigationEnd } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { AuthService } from '@services/auth.service';

import { environment } from '../environments/environment';

import { HttpClient } from '@angular/common/http';
import { ApiService } from '@services/api.service';
import { Device } from '@capacitor/device';
import { SwUpdate } from '@angular/service-worker';
import { GlobalsService } from '@services/globals.service';
import { NotificationsService } from '@services/notifications.service';
import { AuthGuard } from '@guards/auth.guard';

declare var gtag; // Google Analytics

@Component({
	selector: 'app-root',
	templateUrl: 'app.component.html',
	styleUrls: ['app.component.scss'],
})
export class AppComponent {
	showMenu: Boolean = false;

	constructor(
		private platform: Platform,
		private splashScreen: SplashScreen,
		private statusBar: StatusBar,
		public globalsService: GlobalsService,
		private api_: ApiService,
		private http: HttpClient,
		private menu: MenuController,
		private router: Router,
		private authService: AuthService,
		private logger: LoggerService, // private notificationsService: NotificationsService
		private swUpdate: SwUpdate,
		private popupHelper: PopupHelper,
		private notificationsService: NotificationsService,
		public authGuard: AuthGuard
	) {
		this.showMenu = false;

		this.globalsService.globalsChanged.subscribe((globals) => {
			if (this.globalsService.configData.authenticated) this.showMenu = true;
			else this.showMenu = false;
		});

		

		this.router.events.subscribe((e) => {
			if (e instanceof NavigationEnd) {
				// TODO - this snippet is copied from toolbar. Make it DRY
				var menuSearchString = this.router.url.slice(1, this.router.url.length); // Remove the leading / added by router component

				if (menuSearchString.includes('?'))
					//checks if the path has additional params the removes them
					menuSearchString = menuSearchString.slice(0, menuSearchString.indexOf('?'));
				var obj = this.globalsService.allMenuItems.find((o) => o.url === menuSearchString); // Find the page object

				this.logger.debug('app.component constructor menuSearchString, obj', menuSearchString, obj);
				if (obj && !obj.title) obj.title = 'Unknown';

				let tag = {
					page_title: obj.title,
					page_path: e.urlAfterRedirects,
					user_id: this.globalsService.configData.userId,
				};

				gtag('config', 'G-9HPWV3SNQ5', tag);
				this.logger.debug('app.component Google Analytics tag', tag);

				this.globalsService.previousUrl.next(this.globalsService.currentUrl.getValue());
				this.globalsService.currentUrl.next(e.url);

				this.logger.debug(
					'previousUrl currentUrl',
					this.globalsService.previousUrl.getValue(),
					this.globalsService.currentUrl.getValue()
				);
			}
		});

		// this.authService.loginStillValid();

		this.initializeApp();
	}
	
	checkMenuItem(visible:boolean, url: any){
		this.logger.log('profile checking', visible, url);
		if(visible != false){
			if(url.includes("profile")){
				this.logger.log('profile url..................', url);
				let a = this.authGuard.canDisplay("5");
				return a;
			}
			else if(url.includes("message")){
				this.logger.log('profile url..................', url);
				let a = this.authGuard.canDisplay("1");
				return a;
			}
			else if(url.includes("event")){
				this.logger.log('profile url..................', url);
				let a = this.authGuard.canDisplay("2");
				return a;
			}
			else if(url.includes("store")){
				this.logger.log('profile url..................', url);
				let a = this.authGuard.canDisplay("3");
				return a;
			}
			else if(url.includes("member")){
				this.logger.log('profile url..................', url);
				let a = this.authGuard.canDisplay("4");
				return a;
			}
			return false;
		}
	}

	async initializeApp() {
		this.platform.ready().then(async () => {
			this.logger.debug('Initialize app');
			this.statusBar.styleDefault();
			// this.authService.checkLastLogin();
			this.splashScreen.hide();

			// Get Device information
			this.globalsService.deviceInfo = Object.assign(
				{ appVersion: this.globalsService.configData.appVersion },
				await Device.getInfo(),
				await Device.getId()
			);

			await this.authService.loginStillValid();

			// PWA push notifications
			this.notificationsService.pushNotificationSetup();

			this.globalsService.configData.appInitialized = true;

			// check for updates
			this.promptForAppUpdates();
		});
	}

	promptForAppUpdates() {
		// check if service worker in enabled
		if (this.swUpdate.isEnabled) {
			// subscribe to update notifier
			this.swUpdate.versionUpdates.subscribe(async (ev) => {
				this.logger.log('App update Available', ev);
				// prompt user if they want to update now
				if (ev.type === 'VERSION_READY') {
					this.popupHelper.showConfirm(
						'UPDATE AVAILABLE',
						'There is an update available for the app. To update the app NOW press the UPDATE button (This will cause unsaved data to be lost). <br>Alternatively you can press CANCEL, save your edits and then close the app or sign out and sign in again.',
						'Update App',
						() => {
							window.location.reload();
						},
						'Cancel',
						() => {}
					);
				}
			});

			setInterval(async () => {
				this.swUpdate.checkForUpdate();
				this.logger.log('checked for App update');
			}, environment.updateCheckInterval);
		}
	}

	// PWA install related
	@HostListener('window:beforeinstallprompt', ['$event'])
	onbeforeinstallprompt(event) {
		// Prevent Chrome 67 and earlier from offering to install
		event.preventDefault();

		// Stash the event so it can be triggered later.
		this.globalsService.deferredPrompt = event;
		this.globalsService.pwaButton = true;
	}

	addPwaToHomeScreen() {
		// hide our user interface that shows our A2HS button
		this.globalsService.pwaButton = false;

		// Show the prompt
		this.globalsService.deferredPrompt.prompt();

		// Wait for the user to respond to the prompt
		this.globalsService.deferredPrompt.userChoice.then((choiceResult) => {
			if (choiceResult.outcome === 'accepted') {
				console.log('User accepted the A2HS prompt');
			} else {
				console.log('User dismissed the A2HS prompt');
			}
			this.globalsService.deferredPrompt = null;
		});
	}
}
