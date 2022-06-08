import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';

export interface eventType {
	id: number;
	eventName: string;
	startDate: string;
	maxAttendees: number;
	meetingLink: string;
	meetingId: string;
	event_status: {
		id: number;
		status: string;
		html_colour: string;
	};
}

export type eventPeriodOptions = 'past' | 'present';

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
	eventName: string = '';
	meetingId: string = '';

	constructor(
		private logger: NGXLogger,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	async getEventList(page: number, rows: number, events: eventPeriodOptions, search: string = null) {
		let url = this.globalsService.baseUrl + `/dyn/events?page=${page}&rows=${rows}`;
		if (events) {
			url += `&events=${events}`;
		}
		if (search) {
			url += `&search=${search}`;
		}

		this.logger.error('event service - getEventList -request URL', url);
		try {
			let { events } = await lastValueFrom(this.httpClient.get<{ events: eventType[] }>(url));
			
			for (const item of events) {
				// this is needed so apple devices don't throw an error for changing the date format
				item.startDate = item.startDate.replace(' ', 'T');
				//Pass the Meeting ID to use in the QR Code
				this.meetingId = item.meetingId;
			}

			return events;
		} catch (error) {
			this.logger.error('event service - getEventList - error', error);
			this.popupHelper.showToast('Failed to get event list', 'danger');
			throw error;
		}
	}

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
