import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { Location } from '@angular/common';
import { GlobalsService } from '@services/globals.service';
import { NavigateService } from '@services/navigate.service';
import { ApiService } from '@services/api.service';
import { MessagesHelper } from '@utils/messages-helper';
import { eventInfo, EventService } from '@services/event.service';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { PopoverController } from '@ionic/angular';
import { AuthGuard } from '@guards/auth.guard';

@Component({
	selector: 'app-event-detail',
	templateUrl: './event-detail.component.html',
	styleUrls: ['./event-detail.component.scss'],
})
export class EventDetailComponent implements OnInit {
	public eventDetails: eventInfo;
	public eventContact: any;
	public parentEvent: any;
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
		public authGuard: AuthGuard
	) {}

	ngOnInit() {}
	
	negateAuth(){
		return !this.authGuard.canDisplay('2c');
	}
	async ionViewWillEnter() {
		// get passed event id
		let eventId = (this.location.getState() as any)?.eventId;

		if (!eventId) {
			this.logger.log('new event selected');
			eventId = Number(this.activatedRoute.snapshot.queryParamMap.get('eventId'));
			this.logger.log('the new id is ' + eventId);
		}

		this.eventDetails = await this.eventService.getEventDetails(eventId);
		this.logger.log('event details:', this.eventDetails);
		if (this.eventDetails.parentEventId) {
			this.parentEvent = await this.eventService.getEventDetails(this.eventDetails.parentEventId);
		}
		if (eventId) {
			let contactList = await this.eventService.getContactList();
			this.logger.log('Mark Event Details: ', contactList);
			this.logger.log(
				'here1',
				contactList.find((a) => this.eventDetails.userId === a.id),
				this.eventDetails
			);
			this.eventContact = contactList.find((a) => this.eventDetails.userId === a.id);
		}
		this.logger.log('Mark Event Details: ', this.eventDetails);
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
		if (this.eventDetails.currentUserRegistered == true) {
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
				this.eventDetails.currentUserRegistered = result;
			}
		}
	}
	ionViewWillLeave() {
		this.eventService.eventDetails.next(null);
	}
}
