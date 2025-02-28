import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AuthGuard } from '@guards/auth.guard';
import { eventType } from '@services/event.service';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { isSameDay, format } from 'date-fns';

@Component({
	selector: 'app-event-list-body',
	templateUrl: './event-list-body.component.html',
	styleUrls: ['./event-list-body.component.scss'],
})
export class EventListBodyComponent implements OnInit {
	@Input() event: eventType | eventType['childEvents'][0] = null;
	@Input() search: eventType = null;
	@Input() past: boolean = false;

	constructor(private logger: LoggerService, private popupHelper: PopupHelper, private authGuard: AuthGuard) {}

	ngOnInit() {}

	formatEventDateTime(event: eventType | eventType['childEvents'][0]): { text: string, needsIcon: boolean, iconName: string }[] {
		const startDate = new Date(event.startDate);
		const endDate = new Date(event.endDate);
		
		if (isSameDay(startDate, endDate)) {
		  // Same day: show date with calendar icon and time with clock icon
		  return [
			{ text: format(startDate, 'd MMMM yyyy'), needsIcon: true, iconName: "calendar-outline" },
			{ text: `${format(startDate, 'HH:mm')} - ${format(endDate, 'HH:mm')}`, needsIcon: true, iconName: "time-outline" }
		  ];
		} else {
		  // Different days: show start and end dates with calendar icons
		  return [
			{ text: `${format(startDate, 'HH:mm')} - ${format(startDate, 'd MMMM yyyy')}`, needsIcon: true, iconName: "calendar-outline" },
			{ text: `${format(endDate, 'HH:mm')} - ${format(endDate, 'd MMMM yyyy')}`, needsIcon: true, iconName: "calendar-outline" }
		  ];
		}
	  }
	//If the user does not have right to configure the event the should be redirected to event view
	eventDetailOrConfiguration(event: any) {
		if (this.authGuard.canDisplay('2b')) {
			return '/app/tabs/event-configuration';
		} else {
			return '/app/tabs/events/event-detail';
		}
	}

	async goToLink(url) {
		this.logger.log('GO TO LINK', url);
		if (url == null || url == '' || url == undefined) {
			this.popupHelper.showToast('No link available', 'warning');
			return;
		}
		if (!url.includes('http://') && !url.includes('https://')) {
			url = 'http://' + url;
		}
		window.open(url, '_blank', 'noopener');
	}

	checkPrice(event: eventType | eventType['childEvents'][0]) {
		return Number(event?.currentUserPrice);
	}
}