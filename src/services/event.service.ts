import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { error } from 'console';
import { STATUS_CODES } from 'http';
import { NGXLogger } from 'ngx-logger';
import { $ } from 'protractor';
import { catchError, lastValueFrom, map } from 'rxjs';
import { GlobalsService } from './globals.service';

export interface eventType {
	id: number;
	eventName: string;
	startDate: string;
	maxAttendees: number;
	meetingLink: string;
	meetingIdSignIn: string;
	meetingIdSignOut: string;
	event_status: {
		id: number;
		status: string;
		html_colour: string;
	};
	currentUserRegistered: boolean;
}

export interface eventInfo{
			id: number;
			eventName: string;
			eventDescriptionHtml: string;
			startDate: string;
			endDate: string;
			meetingLink: string;
			meetingIdSignIn: string;
			meetingIdSignOut: string;
			venueAddress: string;
			rsvpDate: string;
			maxAttendees: number;
			costForMember: number;
			costForNonMember:number;
			costForStudents: number;
			costForWebinar: number;
			cpdRefNo: string
			cpdPoints: number;
			createdAt: string;
			updatedAt: string;
			userId: number;
			eventStatusId: number;
			parentEventId: null;
			event_status: {
				id: number;
				status: string;
				html_colour: string;
			};
			currentUserRegistered: boolean;
			eventQuestions:
				{
					question:string;
					answer1: string;
					answer2: string;
					answer3: string;
					answer4: string;
					answer5: string;
					correct: number;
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
	eventDetails: eventInfo;
	errorCode: any;
	constructor(
		private logger: NGXLogger,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}


	async getEventDetails(eventId: number){
		try{
			let url = this.globalsService.baseUrl + `/dyn/events?eventId=${eventId}`;
			//test;
			let info = await lastValueFrom(this.httpClient.get<{ events: eventInfo }>(url));
			this.eventDetails = info.events
			return this.eventDetails;

		}catch (error) {
			this.logger.error('event service - getEventDetails - error', error);
			this.popupHelper.showToast('Failed to get event details', 'danger');
			throw error;
		}
	}

	async getEventList(page: number, rows: number, events: eventPeriodOptions, search: string = null) {
		let url = this.globalsService.baseUrl + `/dyn/events?page=${page}&rows=${rows}`;
		if (events) {
			url += `&events=${events}`;
		}
		if (search) {
			url += `&search=${search}`;
		}

		this.logger.info('event service - getEventList -request URL', url);
		try {
			let { events } = await lastValueFrom(this.httpClient.get<{ events: eventType[] }>(url));
			
			for (const item of events) {
				// this.logger.log('checking bools' + item.currentUserRegistered)
				// this is needed so apple devices don't throw an error for changing the date format
				item.startDate = item.startDate.replace(' ', 'T');
				//Pass the Meeting ID to use in the QR Code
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

	async rsvpUser(eventId: string, userId: number){
		try{
			let url = this.globalsService.baseUrl + `/dyn/link-event-user?eventId=${eventId}&userId=${userId}`;
			//do http fetch
			let data = {
				eventId: eventId,
				userId: userId}
			let header =  {headers: {					//just incase
				'Content-Type': 'application/json',
				'x-access-token': this.globalsService.configData.tokenKey,
				 }
			}
			
			let response = await this.httpClient.post<any>(url, data)
			.subscribe({ 
				next: data =>{
					this.logger.log(data.status);
					this.popupHelper.showToast('You have been registered for the event successfully', 'success');
					return true;
				},
				error: error =>{
					if(error.status === 400){
						this.popupHelper.showToast(error.error.errors , 'danger');
						throw error.message;
					
					}
					else{
						this.popupHelper.showToast('You could not be registered. Please make sure you are online and try again.', 'danger');
						throw error.message;
					}
				}
			});
			return true;
		}
		catch (error) {
			this.logger.log('The user registration failed' + error)
			return false;
		}
	}
}
