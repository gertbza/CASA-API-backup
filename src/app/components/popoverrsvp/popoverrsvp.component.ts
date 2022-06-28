import { Component, OnInit, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { EventService } from '@services/event.service';
import { GlobalsService } from '@services/globals.service';
import { NGXLogger } from 'ngx-logger';

@Component({
	selector: 'app-popover',
	templateUrl: './popoverrsvp.component.html',
	styleUrls: ['./popoverrsvp.component.scss'],
})

export class PopoverRsvpComponent implements OnInit {
	private eventId: string = '';
	constructor(
		private popController: PopoverController,
		private logger: NGXLogger,
		private eventService: EventService,
		private globals: GlobalsService
	) {}

	ngOnInit() {}

	ionViewWillEnter() {}

	
	async rsvpUser(){
		//call the rsvpUser from event service
		let registered = await this.eventService.rsvpUser(this.eventId, this.globals.configData.userId);
		this.closePopover();
		return registered;
    }
	
	closePopover() {
		this.logger.log(this.eventId);
		this.popController.dismiss({'message': 'message sent'});
	}
}
