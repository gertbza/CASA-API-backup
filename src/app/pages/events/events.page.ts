import { eventPeriodOptions, eventType } from '@services/event.service';
import { EventService } from '@services/event.service';
import { ScannerHelper } from '@utils/scanner-helper';
import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { ProfileService } from '@services/profile.service';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { CertificateService } from '@services/certificate.service';
import { PopoverController } from '@ionic/angular';
import { UploadsComponent } from '@pages/event-configuration/uploads/uploads.component';
import { GlobalsService } from '@services/globals.service';
import { AuthGuard } from '@guards/auth.guard';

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
			excludedStatues: [1],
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
		if (eventTime === 'past') this.pagePast = 0;
		if (eventTime === 'present') this.pagePresent = 0;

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
			// TODO for the scanner helper the boolean variable needs to change based on if the user is going into the event or leaving the event

			let scanResult: any = await this.scannerHelper.scanBarcodeUsingCameraForAttendance(eventData.id);
			this.logger.info('result', scanResult, scanResult.success, scanResult.type);
			if (scanResult.success == true) {
				this.logger.log('we updating the event');
				this.scannedQRCode(eventData, scanResult);
			}
		}
		//TODO 3065 CPD Certificate button to download my CPD certificate
		else if (ev.clickedButtonData.id === 'Certificate') {
			// generate certificate
			this.certificateService.generateCertificate(eventData.id);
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

	//after scanning the qr code for the event
	async scannedQRCode(event: any, scanResult: any) {
		if (event.currentUserRegistered) {
			if (scanResult.type == 'SIGN OUT' && event.currentUserSignedOut) {
				this.popupHelper.showToast('You have been signed out already', 'warning');
			} else if (scanResult.type == 'SIGN IN' && event.currentUserSignedIn) {
				this.popupHelper.showToast('You have been signed in already', 'warning');
			} else {
				if (scanResult.type == 'SIGN IN') {
					this.eventService.signInUser(event.id, this.globalsService.configData.userId);
					this.popupHelper.showToast('You have signed in successfully', 'success');
				} else {
					this.eventService.signOutUser(event.id, this.globalsService.configData.userId);
					this.popupHelper.showToast('You have signed out successfully', 'success');
				}
			}
		} else {
			this.popupHelper.showToast('You have not been registered for the event. Please register first.', 'warning');
		}
	}

	async openMaterialDownloadPopover(eventId) {
		const popover = await this.popoverController.create({
			component: UploadsComponent,
			cssClass: 'popover-width-large-with-transform',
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

	async rsvpUser(eventId: number, userId: number) {
		//call the rsvpUser from event service
		let registered = await this.eventService.rsvpUser(eventId, userId);
		return registered;
	}

	async rsvpClicked(event: eventType | eventType['childEvents'][0]) {
		if (event.currentUserRegistered == true) {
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
				event.currentUserRegistered = true;
			}
		}
	}
}
