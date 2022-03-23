import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'app-event-configuration',
	templateUrl: './event-configuration.page.html',
	styleUrls: ['./event-configuration.page.scss'],
})
export class EventConfigurationPage implements OnInit {
	reloadPageData: boolean = false;
	constructor() {}

	ngOnInit() {}

	ionViewWillEnter() {
		// used to refresh page in the components for the tabs
		this.reloadPageData = true;
	}

	ionViewWillLeave() {
		this.reloadPageData = false;
	}
}
