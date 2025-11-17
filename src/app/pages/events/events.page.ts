import { ChildEventType, eventPeriodOptions, eventType } from '@services/event.service';
import { EventService } from '@services/event.service';
import { ScannerHelper } from '@utils/scanner-helper';
import { Component, OnInit } from '@angular/core';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { CertificateService } from '@services/certificate.service';
import { PopoverController } from '@ionic/angular';
import { UploadsComponent } from '@pages/event-configuration/uploads/uploads.component';
import { GlobalsService } from '@services/globals.service';
import { AuthGuard } from '@guards/auth.guard';
import { QuestionPopoverComponent } from '@components/question-popover/question-popover.component';
import { CartService } from '@services/cart.service';

@Component({
	selector: 'app-events',
	templateUrl: './events.page.html',
	styleUrls: ['./events.page.scss'],
})
export class EventsPage implements OnInit {
	public searchTextPAST: any = '';
	public searchTextPLANNED: any = '';
	public showRibbons: boolean = false;
	meetingId = '';

	eventListPresent: eventType[] = [];
	eventListPast: eventType[] = [];
	pagePast = 0;
	rowsPast = 25;
	pagePresent = 0;
	rowsPresent = 25;
	receivedAllEventsPast = false;
	receivedAllEventsPresent = false;

	buttonArrayPastParent: Array<buttonRowObj> = [
		{
			id: 'materialDownload',
			icon: 'download-outline',
			name: 'Material <br />Download',
			authIndex: '2e',
			allowedStatues: [2, 4],
		},
		{
			id: 'Quiz',
			icon: 'help-outline',
			name: 'Quiz',
			authIndex: '2d',
			routerLink: '',
			allowedStatues: [2, 4],
		},
		{
			id: 'Certificate',
			icon: 'folder-outline',
			name: 'CPD<br />Certificate',
			authIndex: '2f',
			allowedStatues: [2, 4],
		},
	];

	buttonArrayPastChild: Array<buttonRowObj> = [
		{
			id: 'Quiz',
			icon: 'help-outline',
			name: 'Quiz',
			authIndex: '2d',
			routerLink: '',
			allowedStatues: [2, 4],
		},
	];

	buttonArrayPresentParent: Array<buttonRowObj> = [
		{
			id: 'RSVP',
			icon: 'reader-outline',
			name: 'Register <br />/RSVP',
			authIndex: '2c',
			allowedStatues: [2],
		},
		{
			id: 'Attendance',
			icon: 'barcode-outline',
			name: 'Attendance',
			authIndex: '2d',
			routerLink: '',
			allowedStatues: [2],
		},
		{
			id: 'materialDownload',
			icon: 'download-outline',
			name: 'Material <br />Download',
			authIndex: '2e',
			allowedStatues: [2, 4],
		},

		{
			id: 'Certificate',
			icon: 'folder-outline',
			name: 'CPD<br />Certificate',
			authIndex: '2f',
			allowedStatues: [2, 4],
		},
	];

	buttonArrayPresentChild: Array<buttonRowObj> = [
		{
			id: 'Attendance',
			icon: 'barcode-outline',
			name: 'Attendance',
			authIndex: '2d',
			routerLink: '',
			allowedStatues: [2],
		},
	];

	loadingEvents: boolean = true;
	showLoading: boolean = true;
	errorLoadingData: boolean = false;

	constructor(
		private router: Router,
		public logger: LoggerService,
		private popupHelper: PopupHelper,
		private scannerHelper: ScannerHelper,
		public eventService: EventService,
		private cartService: CartService,
		private certificateService: CertificateService,
		private popoverController: PopoverController,
		private globalsService: GlobalsService,
		public authGuard: AuthGuard
	) {}

	ngOnInit() {}

	ionViewWillEnter() {
		this.doRefresh(null);
	}

	resetValues() {
		this.searchTextPAST = '';
		this.searchTextPLANNED = '';
		this.pagePast = 0;
		this.pagePresent = 0;
		this.receivedAllEventsPast = false;
		this.receivedAllEventsPresent = false;
		this.errorLoadingData = false;
	}

	async doRefresh(ev, resetVariables: boolean = false) {
		this.loadingEvents = true;

		// reset the values
		if (resetVariables) this.resetValues();
		this.logger.info('event page - ionViewWillEnter');

		try {
			// calculate the number of rows to load based on the page number
			let rowPastTemp = this.pagePast > 0 ? (this.pagePast + 1) * this.rowsPast : this.rowsPast;
			let rowPresentTemp = this.pagePresent > 0 ? (this.pagePresent + 1) * this.rowsPresent : this.rowsPresent;

			// getting data
			let pastFn = async () => {
				this.eventListPast = await this.eventService.getEventList(0, rowPastTemp, 'past', this.searchTextPAST);
			};

			let presentFn = async () => {
				this.eventListPresent = await this.eventService.getEventList(
					0,
					rowPresentTemp,
					'present',
					this.searchTextPLANNED
				);
			};

			await Promise.all([pastFn(), presentFn()]);
		} catch (error) {
			this.loadingEvents = false;
			this.errorLoadingData = true;
			throw error;
		}

		//TODO: update MeetingID from API (api has sign in and sign out meetingID, form only has one meetingID)
		if (ev) ev.target.complete();

		this.loadingEvents = false;
		this.showLoading = false;
	}

	// this will search the events based on the search text
	async search(ev: any, eventTime: eventPeriodOptions) {
		this.loadingEvents = true;
		if (eventTime === 'past') {
			this.pagePast = 0;
			this.receivedAllEventsPast = false;
			this.searchTextPAST = ev.detail.value;
		}
		if (eventTime === 'present') {
			this.pagePresent = 0;
			this.receivedAllEventsPresent = false;
			this.searchTextPLANNED = ev.detail.value;
		}

		try {
			// get data
			let tempData = await this.eventService.getEventList(
				this.pagePast,
				this.rowsPast,
				eventTime,
				ev.detail.value
			);
			// save data
			if (eventTime === 'past') this.eventListPast = tempData;
			if (eventTime === 'present') this.eventListPresent = tempData;
			this.loadingEvents = false;
		} catch (error) {
			this.loadingEvents = false;
			this.errorLoadingData = true;
			throw error;
		}
	}

	// when the user scrolls more data will load
	async loadDataOnScroll(ev, eventTime: eventPeriodOptions) {
		let page = 0;
		let search = null;
		if (eventTime === 'past') {
			page = this.pagePast += 1;
			search = this.searchTextPAST;
		}
		if (eventTime === 'present') {
			page = this.pagePresent += 1;
			search = this.searchTextPLANNED;
		}
		try {
			// get data
			let tempArray = await this.eventService.getEventList(page, this.rowsPast, eventTime, search);
			if (tempArray?.length > 0) {
				// save data
				if (eventTime === 'past') this.eventListPast.push(...tempArray);
				if (eventTime === 'present') this.eventListPresent.push(...tempArray);
			} else {
				if (eventTime === 'past') this.receivedAllEventsPast = true;
				if (eventTime === 'present') this.receivedAllEventsPresent = true;
				this.popupHelper.showToast('All items have been loaded', 'success');
			}
		} catch (error) {
			ev.target.complete();
			this.loadingEvents = false;
			this.errorLoadingData = true;
			throw error;
		}

		ev.target.complete();
	}

	toEventDetail(event: any) {
		this.router.navigate(['/app/tabs/events/event-detail'], {
			state: event,
			queryParams: { eventId: event.id },
		});
	}

	// ================== Button Row Click Functions ==================

	async buttonRowClick(ev, eventData: eventType | ChildEventType) {
		let parentEvent = undefined;
		if (eventData.parentEventId) {
			parentEvent =
				this.eventListPast.find((obj) => obj.id === eventData.parentEventId) ||
				this.eventListPresent.find((obj) => obj.id === eventData.parentEventId);
		}

		if (ev.clickedButtonData.id === 'Attendance') {
			let scanResult = await this.scannerHelper.scanBarcodeUsingCameraForAttendance(eventData.id);
			this.logger.info('sign in/sign out result', scanResult, scanResult.success);
			this.doRefresh(null);
		} else if (ev.clickedButtonData.id === 'Certificate') {
			this.getCertificate(eventData, parentEvent);
		} else if (ev.clickedButtonData.id === 'Quiz') {
			this.doQuiz(eventData, parentEvent);
		} else if (ev.clickedButtonData.id == 'RSVP') {
			// RSVP user
			this.eventService.rsvpClicked(eventData, parentEvent);
		} else if ((ev.clickedButtonData.id = 'materialDownload')) {
			// open material downloader page
			this.openMaterialDownloadPopover(eventData.id);
		} else if (ev.clickedButtonData.routerLink) {
			this.router.navigate([ev.clickedButtonData.routerLink], {
				state: eventData,
			});
		}
	}

	async openMaterialDownloadPopover(eventId) {
		const popover = await this.popoverController.create({
			component: UploadsComponent,
			cssClass: 'popover-width-large',
			backdropDismiss: true,
			translucent: true,
			animated: false,
			componentProps: {
				popoverMode: true,
				eventId: eventId,
			},
		});
		await popover.present().then((data) => {});

		await popover.onDidDismiss().then((data) => {});
	}

	async getCertificate(event: eventType | ChildEventType, parentEvent?: eventType) {
		// check if the user has paid if there is a price
		if (await this.eventService.checkIfEventNeedsPayment(parentEvent ? parentEvent : event)) return;

		if (!this.canUserGetCertificate(event)) return;

		// generate certificate
		await this.certificateService.generateCertificate(event.id);
	}

	async doQuiz(event: eventType | ChildEventType, parentEvent?: eventType) {
		// check if tests have been set up
		if (event.noOfEventQuestions < 1) {
			this.popupHelper.showToast('Quiz is not yet available.', 'warning');
			return;
		}

		// check if the user has paid if there is a price
		if (await this.eventService.checkIfEventNeedsPayment(parentEvent ? parentEvent : event, true)) return;

		const popover = await this.popoverController.create({
			component: QuestionPopoverComponent,
			cssClass: 'popover-width-large',
			backdropDismiss: false,
			animated: false,
			componentProps: {
				eventId: event.id,
			},
		});
		popover.present();

		let result = await popover.onDidDismiss();

		if (!result?.data?.passed) return;
		this.doRefresh(null);
	}

	// ================== Naming functions ==================
	RSVPString(event: eventType | ChildEventType) {
		let string = '<br>';
		if (event?.currentUserRegistered) {
			string += '(Registered)';
		} else if (event?.currentUserPaid) {
			string += '(Paid)';
		} else if (event?.currentUserEventInCart) {
			string += '(In Cart)';
		} else if (event?.maxAttendees && event?.totalRegisteredUsers >= event?.maxAttendees) {
			string += '(No Space <br>available)';
		} else if (this.eventService.eventNeedsPayment(event)) {
			string += '(Add to cart)';
		}
		return string;
	}

	CPDString(event: eventType | ChildEventType) {
		let string = '';

		if (this.eventInCart(event)) {
			string += '<br>(In Cart)';
		} else if (this.eventService.eventNeedsPayment(event)) {
			string += '<br>(Add to cart)';
		}

		return string;
	}

	CPDAttendance(event: eventType | ChildEventType, parentEvent?: eventType) {
		let string = '';
		if (event?.currentUserRegistered && event?.currentUserSignedIn && event?.currentUserSignedOut) {
			string += '<br>(Attended)';
		} else if (event?.currentUserRegistered || parentEvent?.currentUserRegistered) {
			string += '<br>(Not Attended)';
		}

		return string;
	}
	
		isQuizLocked(event: eventType | ChildEventType): boolean {
	// Locked if: attempted 2+ times AND hasn't passed
	return (event?.userQuizAttempts >= 2) && !event?.currentUserPassedTest;
}

quizName(event: eventType | ChildEventType, parentId?: eventType) {
	let string = '';
	
	if (event?.noOfEventQuestions < 1) {
		string += '<br>(No Quiz Available)';
	} else if (event?.currentUserPassedTest) {
		string += '<br>(Completed)';
	} else if (this.isQuizLocked(event)) {
		string += '<br>(Max Attempts<br>Reached)';
	} else if (this.eventInCart(parentId ? parentId : event)) {
		string += '<br>(In Cart)';
	} else if (this.eventService.eventNeedsPayment(parentId ? parentId : event)) {
		string += '<br>(Add to cart)';
	} else if (event?.userQuizAttempts > 0) {
		const remaining = 2 - (event.userQuizAttempts || 0);
		string += `<br>(${remaining} attempt${remaining !== 1 ? 's' : ''} left)`;
	}
	
	return string;
}
	// ================== Validation functions ==================

	canUserGetCertificate(event: eventType | ChildEventType) {
		// First check the event if user can get the certificate.
		const hasOwnCert = Boolean(event.canGetEventCPDCert);

		// First check the event if user can get the certificate if a child event exists.
		const hasChildCert =
			'childEvents' in event && event.childEvents.some((child) => Boolean(child.canGetEventCPDCert));

		return hasOwnCert || hasChildCert;
	}

	eventInCart(event: eventType | eventType['childEvents'][0]) {
		return event?.currentUserEventInCart && !event?.currentUserPaid;
	}

	trackByFunction(index: number, item: eventType | eventType['childEvents'][0]): number {
		return item.id;
	}
}
