import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { EventService } from '@services/event.service';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';

interface passedDataType {
	eventId: number;
}
@Component({
	selector: 'app-event-configuration',
	templateUrl: './event-configuration.page.html',
	styleUrls: ['./event-configuration.page.scss'],
})
export class EventConfigurationPage implements OnInit {
	constructor(
		private location: Location,
		private activatedRoute: ActivatedRoute,
		private eventService: EventService,
		public logger: LoggerService,
		private popupHelper: PopupHelper
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		try {
			// Display loading indicator while waiting for http request to complete
			await this.popupHelper.showLoading('Loading ...');
			// reset values
			this.eventService.eventName = '';

			// get passed event id
			let eventId = Number(this.activatedRoute.snapshot.queryParamMap.get('eventId'));
			if (!eventId) {
				eventId = (this.location.getState() as passedDataType).eventId;
			}
			// get event information if there is an event id
			if (eventId) {
				this.eventService.eventDetails.next(await this.eventService.getEventDetailsEditOnly(eventId));
			} else {
				// set to null so the subscriptions are called knowing there is no event to load
				this.eventService.eventDetails.next(null);
			}
		} catch (error) {
			this.logger.error('Event Configuration - Error loading event', error);
		}

		await this.popupHelper.dismissLoading();
	}

	ionViewDidLeave() {
		// needs to be undefined so the subscribed function don't run certain code
		this.eventService.eventDetails.next(undefined);
	}
}
