import { NGXLogger } from 'ngx-logger';
import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import * as moment from 'moment';
import { environment } from '../environments/environment';
import { StorageService } from 'app/core/services/storage.service';

export interface UserRights {
	index: string;
	rights: number;
}

@Injectable({ providedIn: 'root' })
export class GlobalsService {
	globalsChanged = new Subject<{}>();

	profileRequest = new BehaviorSubject<{}>({
		profileId: null, // Profile being requested
		referrer: '', // contract or offer
		referrerId: null, // Contract or Offer ID
	});

	PwaPushToken = new BehaviorSubject<{}>(null);

	defaultUrl: string = 'app/tabs/home';
	// Set base URL for API access
	baseUrl: string = environment.baseUrl;
	baseFileURL: string = environment.baseFileURL;
	stockApiUrl: string = environment.stockApiUrl;

	// max file size for uploading images
	maxFileSizeInBytes = 500000;

	//Variables used for routing - previousUrl is set in app.component.ts using a subscription to router.events
	public previousUrl = new BehaviorSubject(this.defaultUrl);
	public currentUrl = new BehaviorSubject(this.defaultUrl);

	public autoRefreshMessages: boolean = false;
	public mapsAPIKey: string = 'AIzaSyAljeRYn74ohN2X7IVgLeT7WC4ZIe07VS4';
	public menu = [
		// TODO - We have to do a better split for public and member access
		{
			title: 'Home',
			url: 'app/tabs/home',
			icon: 'home-outline',
			visible: true,
			index: 2,
			allowed: true,
			homePage: true, // this is for setting which directory is the home page (only one can be set at a time)
		},
		{
			title: 'Messages',
			url: 'app/tabs/messages',
			icon: 'mail-outline',
			index: 3,
			visible: true,
			// allowed: false,
			// safePage: true,
			// tabMenu: { enable: true, priority: 1 },
			// homePage: false,
		},

		{
			title: 'Events',
			url: 'app/tabs/events',
			icon: 'calendar-outline',
			visible: true,
			index: 200,
			allowed: true,
		},
		{
			title: 'Event Detail',
			url: 'app/tabs/events/event-detail',
			icon: 'calendar-outline',
			visible: false,
			index: 200,
			allowed: true,
		},

		{
			title: 'Event configuration',
			url: 'app/tabs/event-configuration',
			icon: 'calendar-outline',
			visible: false,
			index: 200,
			allowed: true,
		},
		{
			title: 'Store',
			url: 'app/tabs/store',
			icon: 'cart-outline',
			visible: true,
			index: 200,
			allowed: true,
		},
		{
			title: 'Item details',
			url: 'app/tabs/store/detailed',
			icon: 'cart-outline',
			visible: false,
			index: 200,
			allowed: true,
		},
		{
			title: 'Edit item',
			url: 'app/tabs/store/edit-item',
			icon: 'cart-outline',
			visible: false,
			index: 200,
			allowed: true,
		},
		{
			title: 'Members',
			url: 'app/tabs/members',
			icon: 'people-outline',
			visible: true,
			index: 200,
			allowed: true,
		},
		{
			title: 'Login',
			url: 'login',
			icon: 'book-outline',
			visible: false,
			index: 1,
			allowed: true,
		},
		{
			title: 'Register',
			url: 'register',
			icon: 'book-outline',
			visible: false,
			index: 24,
			allowed: true,
		},
		{
			title: 'Reset Password',
			url: 'reset-password',
			icon: 'book-outline',
			visible: false,
			index: 25,
			allowed: true,
		},
		{
			title: 'Payment',
			url: 'app/tabs/payment',
			icon: 'book-outline',
			visible: true,
			index: 200,
			allowed: true,
		},
		{
			title: 'Process Payment',
			url: 'app/tabs/payment/process-payment',
			icon: 'book-outline',
			visible: false,
			index: 200,
			allowed: true,
		},
		{
			title: 'Payment Status',
			url: 'app/tabs/payment/payment-status',
			icon: 'book-outline',
			visible: false,
			index: 200,
			allowed: true,
		},
	];

	public generalMenu = [
		{
			title: 'About',
			url: 'app/tabs/about',
			icon: 'information-circle-outline',
			visible: true,
			index: 15,
			allowed: true,
		},
		{
			title: 'Terms & Conditions',
			url: 'app/tabs/terms',
			icon: 'folder-outline',
			index: 16,
			allowed: true,
		},
		{
			title: 'Privacy policy',
			url: 'app/tabs/privacy',
			icon: 'albums-outline',
			index: 17,
			allowed: true,
		},
		{
			title: 'Help/FAQ',
			url: 'app/tabs/help',
			icon: 'help-circle-outline',
			index: 18,
			allowed: true,
		},
	];

	public userMenu = [
		{
			title: 'Profile',
			url: 'app/tabs/profile',
			icon: 'person-outline',
			index: 200,
			allowed: true,
		},
		{
			title: 'Settings',
			url: 'app/tabs/settings',
			icon: 'settings-outline',
			index: 20,
			allowed: true,
		},
		{
			title: 'Support',
			url: 'app/tabs/support',
			icon: 'medal-outline',
			visible: true,
			index: 21,
			allowed: true,
		},
		{
			title: 'Sign Out',
			url: 'app/tabs/signout',
			icon: 'log-out-outline',
			index: 22,
			allowed: true,
		},
	];

	public allMenuItems = [].concat(this.menu, this.generalMenu, this.userMenu);

	public tabMenu = [
		{
			title: 'Home',
			url: 'home',
			icon: 'home-outline',
			index: 1,
			allowed: true,
		},
		{
			title: 'Messages',
			url: 'messages',
			icon: 'mail-outline',
			index: 2,
		},
		{
			title: 'Events',
			url: 'events',
			icon: 'calendar-outline',
			index: 3,
		},

		{
			title: 'Store',
			url: 'store',
			icon: 'cart-outline',
			index: 4,
			allowed: true,
		},
		{
			title: 'Members',
			url: 'members',
			icon: 'people-outline',
			index: 5,
			allowed: true,
		},
	];

	configData = {
		// User temp information
		userName: '',
		surname: '',
		userId: 0,
		userRoles: [],
		userRights: [
			// {
			// 	index: '1',
			// 	rights: '1,1,1,1',
			// },
			// {
			// 	index: '1a',
			// 	rights: '1,1,1,1',
			// },
			// {
			// 	index: '1b',
			// 	rights: '1,0,1,1',
			// },
			// {
			// 	index: '2',
			// 	rights: '1,1,1,1',
			// },
			// {
			// 	index: '9',
			// 	rights: '1,1,1,1',
			// },
		],
		authenticated: false,
		appInitialized: false,

		//shared global token Key
		tokenKey: '',

		// Version information
		appVersion: '0.0.6',
		versionDate: '2022-06-01',

		// Copyright information
		companyName: 'SmartMob',
		copyrightYear: '2021',

		// Temp application variables
		adsEnabled: true,

		// App settings, can be set by user
		settings: {
			downloadProfilePics: true,
		},
	};

	deviceInfo = {
		// appBuild: '',
		appVersion: '',
		isVirtual: false,
		manufacturer: '',
		model: '',
		serial: '',
		// operatingSystem: '',
		version: '',
		cordova: '',
		platform: '',
		uuid: '',
	};

	// PWA install related
	deferredPrompt: any;
	pwaButton = false;

	constructor(private storageService: StorageService, private logger: NGXLogger) {
		this.storageService.get('jwt-token').then((res: any) => {
			this.configData.tokenKey = res;
		});
	}

	async createAuthorizationHeader() {
		await this.storageService.get('jwt-token').then((res: any) => {
			this.configData.tokenKey = res;
		});
	}

	updateGlobals(newData: { configData?: any }) {
		this.configData = newData.configData;
		this.globalsChanged.next(this.configData);
	}

	public isoDateFormat(date: any) {
		return moment(date).format('DD MMM YYYY');
	}

	/**
	 * Returns calendar date/s for a given filter
	 * @param chosenDate given date filter as per epic v3 date filtering specification
	 */

	public getFilterDates(chosenDate: string) {
		chosenDate = chosenDate.toLowerCase();
		if (chosenDate == 'today'.toLowerCase()) return this.isoDateFormat(moment());
		else if (chosenDate == 'tomorrow'.toLowerCase()) return this.isoDateFormat(moment().add(1, 'days'));
		else if (chosenDate == 'this week'.toLowerCase())
			return this.getDatesBetweenTwoDates(this.getWeek(moment())[0], this.getWeek(moment())[1]); //this.getWeek(this.isoDateFormat(moment()))

		return this.getDatesFromTodayToXdays(moment(), chosenDate);
	}

	/**
	 * Returns a Monday(date) and Sunday(date) in which a given date falls under
	 * @param date date given in a certain week
	 */

	private getWeek(date) {
		// If no date object supplied, use current date
		var now = date ? new Date(date) : new Date();

		// set time to some convenient value
		now.setHours(0, 0, 0, 0);

		// Get the previous Monday
		var monday = new Date(now);
		monday.setDate(monday.getDate() - monday.getDay() + 1);

		// Get next Sunday
		var sunday = new Date(now);
		sunday.setDate(sunday.getDate() - sunday.getDay() + 7);

		// Return array of date objects
		return [monday, sunday];
	}

	/**
	 * Returns an array of all Dates between two dates
	 * @param startDate chosen start date of the week
	 * @param stopDate chosen end date of the week
	 */
	private getDatesBetweenTwoDates(startDate, stopDate) {
		var dateArray = [];
		var currentDate = moment(startDate);
		var endDate = moment(stopDate);
		while (currentDate <= endDate) {
			dateArray.push(this.isoDateFormat(moment(currentDate)));
			currentDate = moment(currentDate).add(1, 'days');
		}
		return dateArray;
	}

	/**
	 * Returns an array of all Dates from startDate to x days
	 * @param startDate chosen start date of the week
	 * @param xDays numbers of days from today
	 */
	private getDatesFromTodayToXdays(startDate, xDays: string) {
		var dateArray = [];
		var currentDate = moment(startDate);
		var nDays = moment().add(parseInt(xDays), 'days');
		while (currentDate <= nDays) {
			dateArray.push(this.isoDateFormat(moment(currentDate)));
			currentDate = moment(currentDate).add(1, 'days');
		}
		return dateArray;
	}

	returnHomeURL() {
		for (const item of this.allMenuItems) {
			if (item.homePage === true) {
				return item.url;
			}
		}
		this.logger.log('Error: No home address set in global menus');
		return '/app/tabs/messages';
	}
}
