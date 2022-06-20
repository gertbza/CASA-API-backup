import { Component, OnInit } from '@angular/core';
import { GlobalsService } from '@services/globals.service';
import { Device } from '@ionic-native/device/ngx';
import { NGXLogger } from 'ngx-logger';

@Component({
	selector: 'app-support',
	templateUrl: './support.page.html',
	styleUrls: ['./support.page.scss'],
})
export class SupportPage implements OnInit {
	constructor(public globalsService: GlobalsService, private device: Device, private logger: NGXLogger) {}

	ngOnInit() {}
}
