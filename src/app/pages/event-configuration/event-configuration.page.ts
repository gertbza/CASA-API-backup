import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { EventService } from '@services/event.service';

interface passedDataType {
	eventId: number;
}
@Component({
	selector: 'app-event-configuration',
	templateUrl: './event-configuration.page.html',
	styleUrls: ['./event-configuration.page.scss'],
})
export class EventConfigurationPage implements OnInit {
	reloadPageData: boolean = false;
	constructor(
		private location: Location,
		private activatedRoute: ActivatedRoute,
		private eventService: EventService
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		// get passed event id
		let eventId = Number(this.activatedRoute.snapshot.queryParamMap.get('eventId'));
		if (!eventId) {
			eventId = (this.location.getState() as passedDataType).eventId;
		}
		// get event information if there is an event id
		if (eventId) {
			await this.eventService.getEventDetails(eventId);
		}

		// used to refresh page in the components for the tabs
		this.reloadPageData = true;
	}

	ionViewWillLeave() {
		this.eventService.eventDetails.next(null);
		this.reloadPageData = false;
	}
}
