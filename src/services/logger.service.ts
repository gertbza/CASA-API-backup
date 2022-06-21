import { environment } from 'environments/environment';
import { loggerLevels } from './logger.service.d';
import { GlobalsService } from '@services/globals.service';
import { lastValueFrom } from 'rxjs';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { NGXLogger } from 'ngx-logger';
import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class LoggerService {
	private httpClientInterceptorBypass: HttpClient;

	constructor(
		private logger: NGXLogger,
		private httpClient: HttpClient,
		private globalsService: GlobalsService,
		private httpBackend: HttpBackend
	) {
		this.httpClientInterceptorBypass = new HttpClient(httpBackend);
	}

	// this send the log to the logger server
	async postLogger(messageArray: any[], loggerLevel: string) {
		// create body
		let body = {
			remoteName: this.globalsService.configData.appName,
			remoteVersion: this.globalsService.deviceInfo?.appVersion,
			remoteDeviceDateTimeUTC: new Date().toISOString(),
			remoteDeviceIdentifier: this.globalsService.deviceInfo?.uuid,
			RemoteUser: this.globalsService.configData?.userId,
			APIDateTimeUTC: '', //This is filled on the server
			logLevel: loggerLevel,
			// convert any[] to string
			logMessage: messageArray.map((item) => this.stringify(item)).join(', '),
			moduleIdentifier: 'component',
		};

		try {
			let result = await lastValueFrom(this.httpClientInterceptorBypass.post(environment.loggerUrl, body));
		} catch (error) {
			console.log('Logger Service - Error submitting logs- ', error);
		}
	}

	// changes any[] to string
	stringify(value) {
		switch (typeof value) {
			case 'string':
				return value;
			case 'object':
				return JSON.stringify(value);
			default:
				return String(value);
		}
	}

	// for logger.trace
	trace(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.TRACE) {
			console.trace(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.TRACE &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'TRACE');
		}
	}

	// for logger.debug
	debug(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.DEBUG) {
			console.debug(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.DEBUG &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'DEBUG');
		}
	}

	// for logger.info
	info(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.INFO) {
			console.info(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.INFO &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'INFO');
		}
	}

	// for logger.log
	log(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.LOG) {
			console.log(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.LOG &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'LOG');
		}
	}

	// for logger.warn
	warn(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.WARN) {
			console.warn(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.WARN &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'WARN');
		}
	}

	// for logger.error
	error(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.ERROR) {
			console.error(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.ERROR &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'ERROR');
		}
	}

	// for logger.fatal
	fatal(message?: any, ...additional: any[]): void {
		if (this.globalsService.loggerLevelConsole <= loggerLevels.FATAL) {
			console.error(message, ...additional);
		}
		if (
			this.globalsService.loggerLevelServer <= loggerLevels.FATAL &&
			this.globalsService.logUntil &&
			new Date() < new Date(this.globalsService.logUntil)
		) {
			this.postLogger([message, ...additional], 'FATAL');
		}
	}
}
