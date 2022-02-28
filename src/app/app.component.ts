import { PopupHelper } from '@utils/popup-helper';
import { Component, HostListener } from '@angular/core';

import { Platform, MenuController } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';

import { GlobalsService } from '../services/globals.service';
import { Router, NavigationEnd } from '@angular/router';
import { NGXLogger } from 'ngx-logger';
import { AuthService } from '@services/auth.service';

// import { firebase } from '@ionic-native/firebase/ngx';
import { environment } from '../environments/environment';

import { filter } from 'rxjs/operators';
// import { NotificationsService } from './core/services/notifications.service';
import { HttpClient } from '@angular/common/http';
import { Plugins } from '@capacitor/core';
import { ApiService } from '@services/api.service';
import { Device } from '@ionic-native/device/ngx';
import { SwUpdate } from '@angular/service-worker';

declare var gtag; // Google Analytics

@Component({
	selector: 'app-root',
	templateUrl: 'app.component.html',
	styleUrls: ['app.component.scss'],
})
export class AppComponent {
	globals: GlobalsService;
	showMenu: Boolean = false;

	constructor(
		private platform: Platform,
		private splashScreen: SplashScreen,
		private statusBar: StatusBar,
		private globService: GlobalsService,
		private api_: ApiService,
		private http: HttpClient,
		private menu: MenuController,
		private router: Router,
		private authService: AuthService,
		private device: Device,
		private logger: NGXLogger, // private notificationsService: NotificationsService
		private swUpdate: SwUpdate,
		private popupHelper: PopupHelper
	) {
		this.globals = this.globService;
		this.menu.enable(false);
		this.showMenu = false;

		this.globService.globalsChanged.subscribe((globals) => {
			this.globals = this.globService;

			if (this.globals.configData.authenticated) this.showMenu = true;
			else this.showMenu = false;
		});

		this.router.events.subscribe((e) => {
			if (e instanceof NavigationEnd) {
				// TODO - this snippet is copied from toolbar. Make it DRY
				var menuSearchString = this.router.url.slice(1, this.router.url.length); // Remove the leading / added by router component

				if (menuSearchString.includes('?'))
					//checks if the path has additional params the removes them
					menuSearchString = menuSearchString.slice(0, menuSearchString.indexOf('?'));
				var obj = this.globals.allMenuItems.find((o) => o.url === menuSearchString); // Find the page object

				this.logger.debug('app.component constructor menuSearchString, obj', menuSearchString, obj);
				if (obj && !obj.title) obj.title = 'Unknown';

				let tag = {
					page_title: obj.title,
					page_path: e.urlAfterRedirects,
					user_id: this.globals.configData.userId,
				};

				gtag('config', 'G-9HPWV3SNQ5', tag);
				this.logger.debug('app.component Google Analytics tag', tag);

				this.globService.previousUrl.next(this.globService.currentUrl.getValue());
				this.globService.currentUrl.next(e.url);

				this.logger.debug(
					'previousUrl currentUrl',
					this.globService.previousUrl.getValue(),
					this.globService.currentUrl.getValue()
				);
			}
		});

		// this.authService.loginStillValid();

		this.initializeApp();
	}

	async initializeApp() {
		this.platform.ready().then(async () => {
			this.logger.debug('Initialize app');
			this.statusBar.styleDefault();
			// this.authService.checkLastLogin();
			this.splashScreen.hide();

			// Device information
			// this.globals.deviceInfo.isVirtual = this.device.isVirtual;
			// this.globals.deviceInfo.manufacturer = this.device.manufacturer;
			// this.globals.deviceInfo.model = this.device.model;
			// this.globals.deviceInfo.serial = this.device.serial;
			// this.globals.deviceInfo.version = this.device.version;
			// this.globals.deviceInfo.cordova = this.device.cordova;
			// this.globals.deviceInfo.platform = this.device.platform;
			// this.globals.deviceInfo.uuid = this.device.uuid;
			this.globals.deviceInfo.appVersion = this.globals.configData.appVersion;

			await this.authService.loginStillValid();

			// PWA push notifications
			// firebase.initializeApp(environment.firebase);
			// await this.notificationsService.init();
			// await this.notificationsService.requestPermission();

			this.globals.configData.appInitialized = true;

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
		this.globals.deferredPrompt = event;
		this.globals.pwaButton = true;
	}

	addPwaToHomeScreen() {
		// hide our user interface that shows our A2HS button
		this.globals.pwaButton = false;

		// Show the prompt
		this.globals.deferredPrompt.prompt();

		// Wait for the user to respond to the prompt
		this.globals.deferredPrompt.userChoice.then((choiceResult) => {
			if (choiceResult.outcome === 'accepted') {
				console.log('User accepted the A2HS prompt');
			} else {
				console.log('User dismissed the A2HS prompt');
			}
			this.globals.deferredPrompt = null;
		});
	}
}
