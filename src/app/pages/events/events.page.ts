import { eventPeriodOptions, eventType } from '@services/event.service';
import { EventService } from '@services/event.service';
import { ScannerHelper } from '@utils/scanner-helper';
import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { ActivatedRoute, Router } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import jsPDF from 'jspdf';
import { ProfileService } from '@services/profile.service';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { CertificateService } from '@services/certificate.service';
import { PopoverController } from '@ionic/angular';
import { UploadsComponent } from '@pages/event-configuration/uploads/uploads.component';
import { GlobalsService } from '@services/globals.service';
import { PopoverRsvpComponent } from '@components/popoverrsvp/popoverrsvp.component';

@Component({
	selector: 'app-events',
	templateUrl: './events.page.html',
	styleUrls: ['./events.page.scss'],
})
export class EventsPage implements OnInit {
	public searchTextPAST: any = '';
	public searchTextPLANNED: any = '';
	public showRibbons: boolean = false;
	// public confirmRsvp: PopoverRsvpComponent;
	onEventPage = false;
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
			authIndex: '',
			excludedStatues: [],
		},
		{
			id: 'Authenticator',
			icon: 'barcode-outline',
			name: 'Attendance',
			authIndex: '',
			routerLink: '',
			excludedStatues: [],
		},
		{
			id: 'materialDownload',
			icon: 'download-outline',
			name: 'Material <br />Download',
			authIndex: '',
			excludedStatues: [],
		},

		{
			id: 'Certificate',
			icon: 'download-outline',
			name: 'Material <br />Download',
			authIndex: '',
			excludedStatues: [],
		},
		// {
		// 	id: 'Certificate',
		// 	icon: 'folder-outline',
		// 	name: 'CPD <br />Certificate',
		// 	authIndex: '',
		// 	routerLink: 'app/tabs/messages',
		// 	excludedStatues: [],
		// },
	];

	constructor(
		private datePipe: DatePipe,
		private router: Router,
		public logger: LoggerService,
		private popupHelper: PopupHelper,
		private scannerHelper: ScannerHelper,
		private eventService: EventService,
		private profileService: ProfileService,
		private pictureSketchHelper: PictureSketchHelper,
		private certificateService: CertificateService,
		private popoverController: PopoverController,
		private globalsService: GlobalsService,
		private popOver: PopoverController // private confirmRsvp: PopoverRsvpComponent
	) {}

	ngOnInit() {
		this.onEventPage = true;
	}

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
	}
	async doRefresh(ev) {
		this.resetValues();
		this.logger.info('event page - ionViewWillEnter');
		this.eventListPast = await this.eventService.getEventList(this.pagePast, this.rowsPast, 'past');
		this.eventListPresent = await this.eventService.getEventList(this.pagePresent, this.rowsPresent, 'present');
		this.logger.info('event page - ionViewWillEnter - event list', this.eventListPast, this.eventListPresent);

		//TODO: update MeetingID from API (api has sign in and sign out meetingID, form only has one meetingID)
		if (ev) ev.target.complete();
	}

	async buttonRowClick(ev, eventData: eventType) {
		if (ev.clickedButtonData.id === 'Authenticator') {
			// TODO for the scanner helper the boolean variable needs to change based on if the user is going into the event or leaving the event
			let scanResult = this.scannerHelper.scanBarcodeUsingCameraForAttendance(eventData.id, true);
		}
		//TODO 3065 CPD Certificate button to download my CPD certificate
		else if (ev.clickedButtonData.id === 'Certificate') {
			this.certificateService.generateCertificate(true);
		} else if (ev.clickedButtonData.id == 'RSVP') {
			this.logger.log('user clicked the rsvp button');
			this.logger.log('is the user registered? ' + eventData.currentUserRegistered);
			this.logger.log('IDs:' + eventData.id + this.globalsService.configData.userId);
			this.rsvpClicked(eventData);
		} else if ((ev.clickedButtonData.id = 'materialDownload')) {
			this.openMaterialDownloadPopover(eventData.id);
		} else if (ev.clickedButtonData.routerLink) {
			this.router.navigate([ev.clickedButtonData.routerLink], {
				state: eventData,
			});
		}
	}

	eventClick(ev) {
		this.logger.log('MARK EVENT', ev);
		this.logger.log('MARK EVENT', ev.target);
		this.logger.log('MARK EVENT', ev);
	}

	// this will search the events based on the search text
	async search(ev: any, eventTime: eventPeriodOptions) {
		if (eventTime === 'past') {
			this.pagePast = 0;
			this.receivedAllEventsPast = false;
			this.eventListPast = await this.eventService.getEventList(
				this.pagePast,
				this.rowsPast,
				'past',
				ev.detail.value
			);
		}
		if (eventTime === 'present') {
			this.pagePresent = 0;
			this.receivedAllEventsPresent = false;
			this.eventListPresent = await this.eventService.getEventList(
				this.pagePresent,
				this.rowsPresent,
				'present',
				ev.detail.value
			);
		}
	}

	// when the user scrolls more data will load
	async loadDataOnScroll(ev, eventTime: eventPeriodOptions) {
		if (eventTime === 'past') {
			this.pagePast += 1;
			let tempArray = await this.eventService.getEventList(
				this.pagePast,
				this.rowsPast,
				'past',
				this.searchTextPAST
			);
			if (tempArray.length < this.rowsPast) {
				this.receivedAllEventsPast = true;
			}
			this.eventListPast.push(...tempArray);
		}
		if (eventTime === 'present') {
			this.pagePresent += 1;
			let tempArray = await this.eventService.getEventList(
				this.pagePresent,
				this.rowsPresent,
				'present',
				this.searchTextPLANNED
			);
			if (tempArray.length < this.rowsPresent) {
				this.receivedAllEventsPresent = true;
			}
			this.eventListPresent.push(...tempArray);
		}

		ev.target.complete();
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
				onEventPage: this.onEventPage,
			},
		});
		await popover.present().then((data) => {});

		await popover.onDidDismiss().then((data) => {});
	}

	async rsvpUser(eventId: string, userId: number) {
		//call the rsvpUser from event service
		let registered = await this.eventService.rsvpUser(eventId, userId);
		return registered;
	}

	async rsvpClicked(event: any) {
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
				event.currentUserRegistered = result;
			}
		}
		// await this.eventService.rsvpUser(event.id, this.globalsService.configData.userId)
		// const pop = await this.popOver.create({
		// 	component: PopoverRsvpComponent,
		// 	componentProps: {event: event}
		// });
		// await pop.present();
		// pop.onDidDismiss().then(
		// 	(data)=>{
		// 		this.logger.log('Rsvp clicked', data.data)

		// 	}
		// )
	}
}
