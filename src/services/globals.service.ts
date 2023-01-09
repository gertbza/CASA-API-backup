import { loggerLevels } from '@services/logger.service.d';
import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import * as moment from 'moment';
import { environment } from '../environments/environment';
import { StorageService } from 'app/core/services/storage.service';
import { DeviceId, DeviceInfo } from '@capacitor/device';

interface menuType {
	title: string;
	url: string;
	icon: string;
	visible: boolean;
	helpIndex?: number;
	permissionsIndex: string | string[];
	homePage?: boolean;
}

interface permissionsType {
	id: number;
	index: string;
	name: string;
	description: string;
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

	defaultUrl: string = '/app/tabs/home';
	// Set base URL for API access
	baseUrl: string = environment.baseUrl;
	azureDirectImageURL: string = environment.azureDirectImageURL;

	// logger settings
	loggerUrl: string = environment.loggerUrl;
	loggerLevelConsole: number = environment.loggerLevel;
	loggerLevelServer: number = loggerLevels.OFF;
	logUntil: string = '';

	// PayGate configuration
	paygateId: string = environment.paygateId;

	// max file size for uploading images
	maxFileSizeInBytes = 500000;

	//Variables used for routing - previousUrl is set in app.component.ts using a subscription to router.events
	public previousUrl = new BehaviorSubject(this.defaultUrl);
	public currentUrl = new BehaviorSubject(this.defaultUrl);

	public autoRefreshMessages: boolean = false;
	public mapsAPIKey: string = 'AIzaSyAljeRYn74ohN2X7IVgLeT7WC4ZIe07VS4';
	public menu: menuType[] = [
		// TODO - We have to do a better split for public and member access
		{
			title: 'Home',
			url: '/app/tabs/home',
			icon: 'home-outline',
			visible: true,
			permissionsIndex: 'allowed',
			homePage: true, // this is for setting which directory is the home page (only one can be set at a time)
			helpIndex: 1,
		},
		{
			title: 'Messages',
			url: '/app/tabs/messages',
			icon: 'mail-outline',

			permissionsIndex: '1',
			visible: true,
			helpIndex: 2,
		},

		{
			title: 'Events',
			url: '/app/tabs/events',
			icon: 'calendar-outline',
			visible: true,
			permissionsIndex: '2',
			helpIndex: 3,
		},
		{
			title: 'Event Detail',
			url: '/app/tabs/events/event-detail',
			icon: 'calendar-outline',
			visible: false,
			permissionsIndex: '2',
			helpIndex: 22,
		},

		{
			title: 'Event configuration',
			url: '/app/tabs/event-configuration',
			icon: 'calendar-outline',
			visible: false,
			permissionsIndex: ['2a', '2b'],
			helpIndex: 4,
		},
		{
			title: 'Orders',
			url: '/app/tabs/store/orders',
			icon: 'calendar-outline',
			visible: false,
			permissionsIndex: 'allowed',
			helpIndex: 23,
		},
		{
			title: 'Store',
			url: '/app/tabs/store',
			icon: 'cart-outline',
			visible: true,
			permissionsIndex: '3',
			helpIndex: 5,
		},
		{
			title: 'Item details',
			url: '/app/tabs/store/detailed',
			icon: 'cart-outline',
			visible: false,
			permissionsIndex: '3',
			helpIndex: 6,
		},
		{
			title: 'Add/Edit item',
			url: '/app/tabs/store/edit-item',
			icon: 'cart-outline',
			visible: false,
			permissionsIndex: ['3b', '3c'],
			helpIndex: 7,
		},
		{
			title: 'Members',
			url: '/app/tabs/members',
			icon: 'people-outline',
			visible: true,
			permissionsIndex: '4',
			helpIndex: 8,
		},
		{
			title: 'Login',
			url: '/login',
			icon: 'book-outline',
			visible: false,
			permissionsIndex: 'allowed',
			helpIndex: 16,
		},
		{
			title: 'Register',
			url: '/register',
			icon: 'book-outline',
			visible: false,
			permissionsIndex: 'allowed',
			helpIndex: 17,
		},
		{
			title: 'Reset Password',
			url: '/reset-password',
			icon: 'book-outline',
			visible: false,
			permissionsIndex: 'allowed',
			helpIndex: 18,
		},
		{
			title: 'Payment',
			url: '/app/tabs/payment',
			icon: 'book-outline',
			visible: false,
			permissionsIndex: 'allowed',
			helpIndex: 19,
		},

		{
			title: 'Payment Status',
			url: '/app/tabs/payment/payment-status',
			icon: 'book-outline',
			visible: false,
			permissionsIndex: 'allowed',
			helpIndex: 20,
		},
	];

	public generalMenu: menuType[] = [
		// {
		// 	title: 'About',
		// 	url: '/app/tabs/about',
		// 	icon: 'information-circle-outline',
		// 	visible: true,
		// 	permissionsIndex: 'allowed',
		// 	helpIndex: 9,
		// },
		{
			title: 'Terms & Conditions',
			url: '/app/tabs/terms',
			icon: 'folder-outline',
			permissionsIndex: 'allowed',
			visible: true,
			helpIndex: 10,
		},
		{
			title: 'Payment T&Cs',
			url: '/app/tabs/payment-terms',
			icon: 'card-outline',
			permissionsIndex: 'allowed',
			visible: true,
			helpIndex: 14,
		},
		{
			title: 'Privacy policy',
			url: '/app/tabs/privacy',
			icon: 'albums-outline',
			permissionsIndex: 'allowed',
			visible: true,
			helpIndex: 11,
		},
		{
			title: 'Help/FAQ',
			url: '/app/tabs/help',
			icon: 'help-circle-outline',
			permissionsIndex: 'allowed',
			visible: true,
			helpIndex: 12,
		},
	];

	public userMenu: menuType[] = [
		{
			title: 'Profile',
			url: '/app/tabs/profile',
			icon: 'person-outline',
			permissionsIndex: '5',
			visible: true,
			helpIndex: 13,
		},
		// {
		// 	title: 'Settings',
		// 	url: '/app/tabs/settings',
		// 	icon: 'settings-outline',
		// 	permissionsIndex: 'allowed',
		// 	visible: true,
		// 	helpIndex: 14,
		// },
		{
			title: 'Support',
			url: '/app/tabs/support',
			icon: 'medal-outline',
			visible: true,
			permissionsIndex: 'allowed',
			helpIndex: 15,
		},
		{
			title: 'Sign Out',
			url: '/app/tabs/signout',
			icon: 'log-out-outline',
			permissionsIndex: 'allowed',
			visible: true,
			helpIndex: 21,
		},
	];

	public allMenuItems: menuType[] = [].concat(this.menu, this.generalMenu, this.userMenu);

	public tabMenu: menuType[] = [
		{
			title: 'Home',
			url: 'home',
			icon: 'home-outline',
			permissionsIndex: 'allowed',
			visible: true,
		},
		{
			title: 'Messages',
			url: 'messages',
			icon: 'mail-outline',
			permissionsIndex: '1',
			visible: true,
		},
		{
			title: 'Events',
			url: 'events',
			icon: 'calendar-outline',
			permissionsIndex: '2',
			visible: true,
		},

		{
			title: 'Store',
			url: 'store',
			icon: 'cart-outline',
			permissionsIndex: '3',
			visible: true,
		},
		{
			title: 'Members',
			url: 'members',
			icon: 'people-outline',
			permissionsIndex: '4',
			visible: true,
		},
	];

	userPermissions: BehaviorSubject<permissionsType[]> = new BehaviorSubject([]);

	configData = {
		// User temp information
		userName: '',
		surname: '',
		userId: 0,
		userRoles: [],
		authenticated: false,
		appInitialized: false,

		//shared global token Key
		tokenKey: '',

		// App name
		appName: 'CASA-app',

		// Version information
		appVersion: '0.1.2a - Cart update',
		versionDate: '2023-01-09',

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

	// device information
	deviceInfo: DeviceInfo & DeviceId & { appVersion: string } = null;

	// PWA install related
	deferredPrompt: any;
	pwaButton = false;

	constructor(private storageService: StorageService) {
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
}
