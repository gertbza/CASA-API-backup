import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';

export interface congressList {
	id: number;
	name: string;
}

export interface contactList {
	id: number;
	name: string;
	number: string;
}

@Injectable({
	providedIn: 'root',
})
export class EventService {
	constructor(
		private logger: NGXLogger,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	async getCongressList() {
		try {
			// let httpCall = this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/warehouses');
			// let results: congressList[] = (await lastValueFrom(httpCall)).result;
			let results: congressList[] = [
				{ id: 0, name: 'Clinical Management Congress' },
				{ id: 1, name: 'Client Congress' },
				{ id: 2, name: 'Breakthrough Studies Congress' },
			];

			return results;
		} catch (error) {
			this.popupHelper.showToast('Failed to get warehouse list', 'danger');
		}
	}
	async getContactList() {
		try {
			// let httpCall = this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/warehouses');
			// let results: congressList[] = (await lastValueFrom(httpCall)).result;
			let results: contactList[] = [
				{ id: 0, name: 'Tom Smith', number: '012345678' },
				{ id: 1, name: 'Jack Doe', number: '082345678' },
				{ id: 2, name: 'Will Addams', number: '011789456' },
			];

			return results;
		} catch (error) {
			this.popupHelper.showToast('Failed to get warehouse list', 'danger');
		}
	}
}
