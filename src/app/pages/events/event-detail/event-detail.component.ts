import { ActivatedRoute } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { Location } from '@angular/common';
import { GlobalsService } from '@services/globals.service';
import { NavigateService } from '@services/navigate.service';
import { ApiService } from '@services/api.service';
import { MessagesHelper } from '@utils/messages-helper';
import { EventService } from '@services/event.service';

@Component({
	selector: 'app-event-detail',
	templateUrl: './event-detail.component.html',
	styleUrls: ['./event-detail.component.scss'],
})
export class EventDetailComponent implements OnInit {
	public eventDetails: any;
	constructor(
		private logger: LoggerService,
		private location: Location,
		private popupHelper: PopupHelper,
		private globals: GlobalsService,
		private api_: ApiService,
		public navigateService: NavigateService,
		public messagesHelper: MessagesHelper,
		private eventService: EventService,
		private activatedRoute: ActivatedRoute
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		// get passed id
		let eventId = Number(this.activatedRoute.snapshot.queryParamMap.get('eventId'));

		let passedData: any = this.location.getState();
		this.logger.log('Mark 01', passedData);
		this.logger.log('Mark 02', this.globals.configData.tokenKey);
		// this.eventDetails.next(passedData) ;

		this.eventDetails.next(await this.api_.getEventDetails(passedData));
		this.logger.log('Mark Event Details: ', this.eventDetails);
		// checks if the page needs to load a previous post or start a new one
		if (passedData.loadPage === true) {
			this.logger.log('Mark 02', passedData);
			// await this.reloadPage();
		} else {
		}
	}
}
