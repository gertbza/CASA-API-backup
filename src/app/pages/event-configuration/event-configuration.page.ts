import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { EventService } from '@services/event.service';

interface passedDataType{
	eventId: number
}
@Component({
	selector: 'app-event-configuration',
	templateUrl: './event-configuration.page.html',
	styleUrls: ['./event-configuration.page.scss'],
})

export class EventConfigurationPage implements OnInit {
	reloadPageData: boolean = false;
	constructor(private location: Location,
		private eventService: EventService) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		let passedData = this.location.getState() as passedDataType;
		await this.eventService.getEventDetails(passedData.eventId);
		// used to refresh page in the components for the tabs
		this.reloadPageData = true;
	}

	ionViewWillLeave() {
		this.reloadPageData = false;
	}
}
