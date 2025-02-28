import { eventPeriodOptions, eventType } from '@services/event.service';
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

	buttonArray: Array<buttonRowObj> = [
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
			excludedStatues: [1],
		},

		{
			id: 'Certificate',
			icon: 'folder-outline',
			name: 'CPD<br />Certificate',
			authIndex: '2f',
			excludedStatues: [1],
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
		private eventService: EventService,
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

	async doRefresh(ev) {
		this.loadingEvents = true;
		this.resetValues();
		this.logger.info('event page - ionViewWillEnter');

		try {
			// getting data
			let pastFn = async () => {
				this.eventListPast = await this.eventService.getEventList(this.pagePast, this.rowsPast, 'past');
			};
			let presentFn = async () => {
				this.eventListPresent = await this.eventService.getEventList(
					this.pagePresent,
					this.rowsPresent,
					'present'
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
		if (eventTime === 'past') {
			this.pagePast = 0;
			this.searchTextPAST = ev.detail.value;
		}
		if (eventTime === 'present') {
			this.pagePresent = 0;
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

	async buttonRowClick(ev, eventData: eventType | eventType['childEvents'][0]) {
		if (ev.clickedButtonData.id === 'Attendance') {
			let scanResult = await this.scannerHelper.scanBarcodeUsingCameraForAttendance(eventData.id);
			this.logger.info('sign in/sign out result', scanResult, scanResult.success);
			this.doRefresh(null);
		} else if (ev.clickedButtonData.id === 'Certificate') {
			this.getCertificate(eventData);
		} else if (ev.clickedButtonData.id == 'RSVP') {
			// RSVP user
			this.rsvpClicked(eventData);
		} else if ((ev.clickedButtonData.id = 'materialDownload')) {
			// open material downloader page
			this.openMaterialDownloadPopover(eventData.id);
		} else if (ev.clickedButtonData.routerLink) {
			this.router.navigate([ev.clickedButtonData.routerLink], {
				state: eventData,
			});
		}
	}

	toEventDetail(event: any) {
		this.router.navigate(['/app/tabs/events/event-detail'], {
			state: event,
			queryParams: { eventId: event.id },
		});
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

	async rsvpClicked(event: eventType | eventType['childEvents'][0]) {
		if (event.currentUserRegistered) {
			this.popupHelper.showToast('You have registered for this event already', 'success');
		} else {
			let confirm = await this.popupHelper.showConfirmReturnTrueFalse(
				'Confirm attending event',
				'Will you attend the meeting?',
				'Accept',
				'Decline'
			);
			this.logger.log('Attempt pop up' + confirm);

			if (confirm) {
				let result = await this.eventService.rsvpUser(event.id, this.globalsService.configData.userId);
				if (event?.currentUserPrice && Number(event.currentUserPrice) > 0) {
					event.currentUserEventInCart = true;
				} else {
					event.currentUserRegistered = new Date().toISOString();
				}
			}
		}
	}

	async getCertificate(event: eventType | eventType['childEvents'][0]) {
		// check if the user has signed in and out or needs to do the test
		if (!(event.currentUserSignedIn && event.currentUserSignedOut) && !event.currentUserPassedTest) {
			// check if tests have been set up
			if (event.noOfEventQuestions < 1) {
				this.popupHelper.showToast('Certificate / Quiz is not yet available.', 'warning');
				return;
			}

			// check if the user has paid if there is a price
			if (Number(event.currentUserPrice) > 0 && !event.currentUserPaid) {
				await this.cartService.postEventToCart({ eventId: event.id, forQuiz: true });
				event.currentUserEventInCart = true;
				return;
			}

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

		// generate certificate
		await this.certificateService.generateCertificate(event.id);
	}

	RSVPString(event: eventType | eventType['childEvents'][0]) {
		let string = '<br>';
		if (event?.currentUserRegistered) {
			string += '(Registered)';
		} else if (event?.currentUserPaid) {
			string += '(Paid)';
		} else if (event?.currentUserEventInCart) {
			string += '(In Cart)';
		} else if (event?.maxAttendees && event?.totalRegisteredUsers >= event?.maxAttendees) {
			string += '(No Space <br>available)';
		} else if (Number(event?.currentUserPrice) > 0) {
			string += '(Add to cart)';
		}
		return string;
	}

	CPDString(event: eventType | eventType['childEvents'][0]) {
		let string = 'CPD<br />Certificate';
		if (!(event?.currentUserSignedIn && event?.currentUserSignedOut) && !event?.currentUserPassedTest) {
			string = 'Quiz';
			if (event?.currentUserEventInCart && !event?.currentUserPaid) {
				string += '<br>(In Cart)';
			} else if (Number(event?.currentUserPrice) > 0 && !event?.currentUserPaid) {
				string += '<br>(Add to cart)';
			}
		}

		return string;
	}

	CPDAttendance(event: eventType | eventType['childEvents'][0]) {
		let string = '';
		if (event?.currentUserRegistered && event?.currentUserSignedIn && event?.currentUserSignedOut) {
			string += '<br>(Attended)';
		} else if (event?.currentUserRegistered) {
			string += '<br>(Not Attended)';
		}

		return string;
	}

	checkIfDateIsOlderThanNow(date: string) {
		return new Date(date).getTime() < new Date().getTime();
	}
}
