import { StorageService } from 'app/core/services/storage.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { environment } from '../../../environments/environment';
import { SwUpdate } from '@angular/service-worker';

@Component({
	selector: 'app-support',
	templateUrl: './support.page.html',
	styleUrls: ['./support.page.scss'],
})
export class SupportPage implements OnInit {
	loggerForm: UntypedFormGroup;

	public environment = environment;
	constructor(
		public globalsService: GlobalsService,
		private logger: LoggerService,
		private formBuilder: UntypedFormBuilder,
		private storageService: StorageService,
		public swUpdate: SwUpdate
	) {
		this.loggerForm = this.formBuilder.group({
			loggerTime: [5, [Validators.required]],
			loggerLevel: [2, [Validators.required]],
		});
	}

	ngOnInit() {}

	onSubmit() {
		let body = {
			logUntil: new Date(new Date().getTime() + this.loggerForm.value.loggerTime * 60000).toISOString(),
			logLevel: this.loggerForm.value.loggerLevel,
		};
		this.logger.info('Support page - enable logger results ', body);
		this.storageService.set('enableLoggerInfo', body);
		this.globalsService.logUntil = body.logUntil;
		this.globalsService.loggerLevelServer = body.logLevel;
	}

	displayCurrentTimeLeft() {
		return Math.round((new Date(this.globalsService.logUntil).getTime() - new Date().getTime()) / 60000);
	}

	returnLogLevel() {
		// return this.globalsService.loggerLevelServer;
		switch (this.globalsService.loggerLevelServer) {
			case 0:
				return 'TRACE';
			case 1:
				return 'DEBUG';
			case 2:
				return 'INFO';
			case 3:
				return 'LOG';
			case 4:
				return 'WARN';
			case 5:
				return 'ERROR';
			default:
				return 'FATAL';
		}
	}

	requestAccountDeletion() {
		const email = 'support@smartmob.co.za';
		const subject = 'Account Deletion Request';
		const body = 'I would like to request the deletion of my account. Please proceed with the necessary steps.';
		window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
	}
}
