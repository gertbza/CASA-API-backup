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
	globals: GlobalsService;

	constructor(private globService: GlobalsService, private device: Device, private logger: NGXLogger) {}

	ngOnInit() {
		this.globals = this.globService;
	}
}
