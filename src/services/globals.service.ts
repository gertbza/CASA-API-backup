import { loggerLevels } from '@services/logger.service.d';
import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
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
	externalLink?: boolean;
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

	userPermissions: BehaviorSubject<permissionsType[]> = new BehaviorSubject([]);

	configData = {
		// User temp information
		userName: '',
		surname: '',
		userId: 0,
		userRoles: [],
		authenticated: false,
		appInitialized: false,
		isPwaInstalled: false,

		productionEnv: environment.env.includes('Production'),

		//shared global token Key
		tokenKey: '',

		// App name
		appName: 'CASA-app',

		// Version information
		appVersion: '1.7.0',
		versionDate: '2025-02-22',
		changeDetail: 'Updated Support URL',

		// Copyright information
		companyName: 'SmartMob',
		copyrightYear: '2022',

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

		{
			title: 'Membership system',
			url: 'https://membership.chiropractic.co.za/#/home',
			icon: 'book-outline',
			visible: true,
			permissionsIndex: 'allowed',
			helpIndex: 20,
			externalLink: true,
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
		// Accessible for all users - even if not logged in
		{
			title: 'Privacy policy',
			url: '/privacy',
			icon: 'albums-outline',
			permissionsIndex: '',
			visible: false,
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
		{
			title: 'Settings',
			url: '/app/tabs/settings',
			icon: 'settings-outline',
			permissionsIndex: this.configData.productionEnv ? '' : 'allowed',
			visible: true,
			helpIndex: 14,
		},
		{
			title: 'Support',
			url: '/app/tabs/support',
			icon: 'medal-outline',
			visible: true,
			permissionsIndex: 'allowed',
			helpIndex: 15,
		},
		{
			title: 'Support',
			url: '/support',
			icon: 'medal-outline',
			visible: false,
			permissionsIndex: '',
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
}
