import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { Location } from '@angular/common';
import { GlobalsService } from '@services/globals.service';
import { NavigateService } from '@services/navigate.service';
import { ApiService } from '@services/api.service';
import { MessagesHelper } from '@utils/messages-helper';
import { eventInfo, eventInfoViewOnly, EventService } from '@services/event.service';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { PopoverController } from '@ionic/angular';
import { AuthGuard } from '@guards/auth.guard';
import { ActionSheetController } from '@ionic/angular';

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
		private globals: GlobalsService,
		private api_: ApiService,
		public navigateService: NavigateService,
		public messagesHelper: MessagesHelper,
		private eventService: EventService,
		private activatedRoute: ActivatedRoute,
		private popoverController: PopoverController,
		private apiService: ApiService,
		private globalsService: GlobalsService,
		public authGuard: AuthGuard,
		private actionSheetCtrl: ActionSheetController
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
				this.addToGoogleCalendar();
			  },
			},
			{
			  text: 'ICS (Outlook, Apple Calendar, and others)',
			  handler: () => {
				this.doownloadICS();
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
	
	  addToGoogleCalendar() {
		const event = this.eventDetails;
		const googleUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.eventName)}&dates=${this.formatDate(event.startDate)}/${this.formatDate(event.endDate)}&details=Venue: ${event.venueAddress || ''}`;
		window.open(googleUrl, '_blank');
	  }
	
	  doownloadICS() {
		const event = this.eventDetails;
		const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nSUMMARY:${event.eventName}\nDTSTART:${this.formatDate(event.startDate)}\nDTEND:${this.formatDate(event.endDate)}\nDESCRIPTION:Venue: ${event.venueAddress || ''}\nEND:VEVENT\nEND:VCALENDAR`;
		const blob = new Blob([icsContent], { type: 'text/calendar' });
		const link = document.createElement('a');
		link.href = URL.createObjectURL(blob);
		link.download = `${event.eventName}.ics`;
		link.click();
	  }
	
	  formatDate(date: string): string {
		return new Date(date).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
	  }
}
