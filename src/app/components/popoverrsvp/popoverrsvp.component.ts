import { LoggerService } from '@services/logger.service';
import { Component, OnInit, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { EventService } from '@services/event.service';
import { GlobalsService } from '@services/globals.service';
import { PopupHelper } from '@utils/popup-helper';

@Component({
	selector: 'app-popover',
	templateUrl: './popoverrsvp.component.html',
	styleUrls: ['./popoverrsvp.component.scss'],
})
export class PopoverRsvpComponent implements OnInit {
	private event: any;
	constructor(
		private popController: PopoverController,
		private logger: LoggerService,
		private eventService: EventService,
		private globals: GlobalsService,
		private popupHelper: PopupHelper
	) {}

	ngOnInit() {}

	ionViewWillEnter() {}

	public getEvent() {
		this.logger.log('registerd?' + this.event.currentUserRegistered);
		// if(this.event.currentUserRegistered){
		// this.popupHelper.showToast('You have already registered for the event :', 'success')
		// }
		return this.event;
	}

	async rsvpUser() {
		//call the rsvpUser from event service
		let registered = await this.eventService.rsvpUser(this.event.id, this.globals.configData.userId);
		this.closePopover();
		return registered;
	}

	closePopover() {
		this.logger.log(this.event.id);
		this.popController.dismiss({ message: 'message sent' });
	}
}
