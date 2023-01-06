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
			excludedStatues: [],
		},
		{
			id: 'Authenticator',
			icon: 'barcode-outline',
			name: 'Attendance',
			authIndex: '2d',
			routerLink: '',
			excludedStatues: [],
		},
		{
			id: 'materialDownload',
			icon: 'download-outline',
			name: 'Material <br />Download',
			authIndex: '2e',
			excludedStatues: [],
		},

		{
			id: 'Certificate',
			icon: 'folder-outline',
			name: 'CPD<br />Certificate',
			authIndex: '2f',
			excludedStatues: [],
		},
	];

	loadingEvents: boolean = true;
	showLoading: boolean = true;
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
	}

	async setEventChildrenForEvent(events: eventType[]){
		let newList = [];
		let eventInDetails = [];
		for(const item of events){
			item.childrenEvents = [];
		}
		for(const item of events){
			if (item.parentEventId != null) {
				item.isChild = true;
			}
			else{
				item.isChild = false;
				for( const item2 of events){
					if(item2.parentEventId == item.id ){
						item.childrenEvents.push(item2);
					}
				}
			}
			if(item.isChild == false){
				newList.push(item);
			}
		}
		return newList;
	}
	

	async doRefresh(ev) {
		this.loadingEvents = true;
		this.resetValues();
		this.logger.info('event page - ionViewWillEnter');
		let pastEvents = await this.eventService.getEventList(this.pagePast, this.rowsPast, 'past');
		this.logger.log('pastEvents', pastEvents);
		let list = await this.setEventChildrenForEvent(pastEvents);
		this.logger.log('pastEvents-list', list);
		this.eventListPast =  [...list];
		this.logger.log('past events', this.eventListPast);
		let presentEvents = await this.eventService.getEventList(this.pagePresent, this.rowsPresent, 'present');
		this.eventListPresent = [...await this.setEventChildrenForEvent(presentEvents)];
		// this.eventListPresent = presentEvents;
		// this.eventListPresent = await this.eventService.getEventList(this.pagePresent, this.rowsPresent, 'present');
		this.logger.info('event page - ionViewWillEnter - event list', this.eventListPast,'present events', presentEvents);
		//TODO: update MeetingID from API (api has sign in and sign out meetingID, form only has one meetingID)
		if (ev) ev.target.complete();

		this.loadingEvents = false;
		this.showLoading = false;
	}

	async buttonRowClick(ev, eventData: eventType) {
		if (ev.clickedButtonData.id === 'Authenticator') {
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
			this.certificateService.generateCertificate(eventData.id);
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

	toEventDetail(event: any) {
		this.router.navigate(['/app/tabs/events/event-detail'], {
			state: event,
			queryParams: { eventId: event.id },
		});
	}

	//If the user does not have right to configure the event the should be redirected to event view
	eventDetailOrConfiguration(event: any) {
		if (this.authGuard.canDisplay('2b')) {
			return '/app/tabs/event-configuration';
		} else {
			return '/app/tabs/events/event-detail';
		}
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
			let pastEvents = await this.eventService.getEventList(this.pagePast,this.rowsPast,'past', ev.detail.value);
			if(ev.detail.value == ''){
				this.eventListPast = [...await this.setEventChildrenForEvent(pastEvents)];
			}else{
				this.eventListPast = [...pastEvents];
			}
		}
		if (eventTime === 'present') {
			this.pagePresent = 0;
			this.receivedAllEventsPresent = false;
			let presentEvents = await this.eventService.getEventList(this.pagePresent, this.rowsPresent, 'present', ev.detail.value);
			if(ev.detail.value == ''){
				this.eventListPresent = [...await this.setEventChildrenForEvent(presentEvents)];
			}else{
				this.eventListPresent = [...presentEvents];
			}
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
			let list = [...await this.setEventChildrenForEvent(tempArray)];
			this.eventListPast.push(...list);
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
			let list = [...await this.setEventChildrenForEvent(tempArray)];
			this.eventListPresent.push(...list);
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

	async goToLink(url){
		this.logger.log('GO TO LINK', url);
		if(url == null || url == '' || url == undefined){
			this.popupHelper.showToast('No link available', 'warning');
			return;
		}
		if(!url.includes('http://') && !url.includes('https://')){
			url = 'http://' + url;
		}
		window.open(url, "_blank");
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
	}
}
