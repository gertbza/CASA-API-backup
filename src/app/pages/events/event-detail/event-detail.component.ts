import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { Location } from '@angular/common';
import { GlobalsService } from '@services/globals.service';
import { NavigateService } from '@services/navigate.service';
import { ApiService } from '@services/api.service';
import { eventInfoViewOnly, EventService } from '@services/event.service';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { PopoverController } from '@ionic/angular';
import { AuthGuard } from '@guards/auth.guard';
import { ActionSheetController } from '@ionic/angular';
import { google, outlook, office365, yahoo, ics, CalendarEvent } from 'calendar-link';
import { FileService } from '@services/file.service';

type SupportedCalendars = 'google' | 'outlook' | 'office365' | 'yahoo' | 'ics';

@Component({
	selector: 'app-event-detail',
	templateUrl: './event-detail.component.html',
	styleUrls: ['./event-detail.component.scss'],
})
export class EventDetailComponent implements OnInit {
	public eventDetails: eventInfoViewOnly;

	constructor(
		private logger: LoggerService,
		private location: Location,
		private popupHelper: PopupHelper,
		public navigateService: NavigateService,
		private eventService: EventService,
		private activatedRoute: ActivatedRoute,
		private popoverController: PopoverController,
		private apiService: ApiService,
		private globalsService: GlobalsService,
		public authGuard: AuthGuard,
		private actionSheetCtrl: ActionSheetController,
		private fileService: FileService
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		// get passed event id
		let eventId = (this.location.getState() as any)?.eventId;

		// check if the event is in the url
		if (!eventId) {
			eventId = Number(this.activatedRoute.snapshot.queryParamMap.get('eventId'));
		}

		// get event information
		this.eventDetails = (await this.eventService.getEventDetailsViewOnly(eventId)) as eventInfoViewOnly;
	}

	getRSVPStatus() {
		return this.eventDetails.currentUserRegistered ? 'RSVP' : 'Attending';
	}

	async onAvatar(userIndex: any) {
		let userBio: any = await this.apiService.getBio(userIndex);
		this.logger.log('userBio', userBio);

		const popover = await this.popoverController.create({
			component: UserBioComponent,
			componentProps: { user: userBio, buttons: { message: true, call: false, book: false } },
			cssClass: 'popover-width-large',
			translucent: true,
		});

		await popover.present();
	}

	async rsvpClicked() {
		if (this.eventDetails.currentUserRegistered) {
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
				let result = await this.eventService.rsvpUser(
					this.eventDetails.id,
					this.globalsService.configData.userId
				);
				if (this.eventDetails?.currentUserPrice && Number(this.eventDetails.currentUserPrice) > 0) {
					this.eventDetails.currentUserEventInCart = true;
				} else {
					this.eventDetails.currentUserRegistered = new Date().toISOString();
				}
			}
		}
	}

	disableRSVPButton(eventDetails: eventInfoViewOnly): Boolean {
		return (
			eventDetails?.eventStatusId === 1 ||
			eventDetails?.eventStatusId === 3 ||
			(eventDetails?.currentUserRegistered ? true : false) ||
			eventDetails?.currentUserEventInCart ||
			(eventDetails?.maxAttendees && eventDetails?.totalRegisteredUsers >= eventDetails?.maxAttendees) ||
			new Date(eventDetails?.rsvpDate).getTime() < new Date().getTime()
		);
	}
	async addToCalendar() {
		const actionSheet = await this.actionSheetCtrl.create({
			header: 'Add to Calendar',
			buttons: [
				{
					text: 'Google Calendar',
					handler: () => {
						this.addToGoogleCalendar('google');
					},
				},

				{
					text: 'Office 365 Calendar',
					handler: () => {
						this.addToGoogleCalendar('office365');
					},
				},

				{
					text: 'Outlook Calendar',
					handler: () => {
						this.addToGoogleCalendar('outlook');
					},
				},

				{
					text: 'Yahoo Calendar',
					handler: () => {
						this.addToGoogleCalendar('yahoo');
					},
				},
				{
					text: 'ICS (Outlook, Apple Calendar, and others)',
					handler: () => {
						this.addToGoogleCalendar('ics');
					},
				},
				{
					text: 'Cancel',
					role: 'cancel',
				},
			],
		});
		await actionSheet.present();
	}

	addToGoogleCalendar(calendar: SupportedCalendars) {
		let eventLink = `${this.globalsService.appURL}/app/tabs/events/event-detail?eventId=${this.eventDetails.id}`;
		let description = [`CASA Event: ${this.eventDetails.eventName}`, `Event Link: ${eventLink}`];

		// Set event as an object
		const event: CalendarEvent = {
			uid: `casa-event-${this.eventDetails.id}`,
			title: this.eventDetails.eventName,
			description: description.join(' - '),
			start: this.eventDetails.startDate,
			end: this.eventDetails.endDate,
			busy: true,
			url: eventLink,
		};

		if (this.eventDetails.venueAddress) {
			event.location = this.eventDetails.venueAddress;
		}

		switch (calendar) {
			case 'google':
				window.open(google(event), '_blank'); // https://calendar.google.com/calendar/render...
				break;
			case 'office365':
				window.open(office365(event), '_blank'); // https://outlook.live.com/owa/...
				break;
			case 'outlook':
				window.open(outlook(event), '_blank'); // https://outlook.office.com/owa/...
				break;
			case 'yahoo':
				window.open(yahoo(event), '_blank'); // https://calendar.yahoo.com/?v=60&title=...
				break;
			default:
				let icsString = decodeURIComponent(ics(event).split(',')[1]);
				const blob = new Blob([icsString], { type: 'text/calendar;charset=utf-8' }); // standard ICS file based on https://icalendar.org
				this.fileService.downloadFile(blob, this.eventDetails.eventName);
				break;
		}
	}
}
