import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';
import { catchError, lastValueFrom, Observable } from 'rxjs';
import { GlobalsService } from './globals.service';


export interface BasicInfoType{
	id: number;
	userId: number,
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
}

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
			eventQuestions:[
				{
					[x: string]: any;
					question:string;
					answer1: string;
					answer2: string;
					answer3: string;
					answer4: string;
					answer5: string;
					correct: number;
				}
			]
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
	postBasicInfoResults: BasicInfoType;
	eventQuestions: any;
	eventAnswers: string[];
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

			this.eventQuestions = this.eventDetails.eventQuestions.map(question => question.question);
			for(let i = 1; i < 6; i++){
				this.eventAnswers = this.eventDetails.eventQuestions.map(answer => answer.answer1);
			}
			return this.eventDetails;

		}catch (error) {
			this.logger.error('event service - getEventDetails - error', error);
			this.popupHelper.showToast('Failed to get event details', 'danger');
			throw error;
		}
	}

	async postBasicInfo(basicInfoData: BasicInfoType){
		try
		{
			let url = this.globalsService.baseUrl + `/dyn/events-basic-info`;
			let info  = this.httpClient.post<{ info: BasicInfoType; }>(url, basicInfoData)
			.subscribe(data => {
				data.info == basicInfoData},
				);

			if (info) {
				this.popupHelper.showToast('Information Successfully Saved ', 'success');
				return true;
			} else {
				this.popupHelper.showToast('failed to Save Information', 'danger');
				return false;
			}
		}
		catch (error) {
			this.logger.error('event service - postBasicInfo - error', error);
			this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
			throw error;
		}
	}

	async postCPD(cpdFormData: any){
		try
		{
			let url = this.globalsService.baseUrl + `/dyn/events-cpd`;
			let info  = this.httpClient.post<{ info: eventInfo; }>(url, cpdFormData)
			.subscribe(data => {
				data.info.cpdRefNo == cpdFormData.event_number,
				data.info.cpdPoints == cpdFormData.cpd_points
			},
				);

			if (info) {
				this.popupHelper.showToast('Information Successfully Saved ', 'success');
				return true;
			} else {
				this.popupHelper.showToast('failed to Save Information', 'danger');
				return false;
			}
		}
		catch (error) {
			this.logger.error('event service - postCPD - error', error);
			this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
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
}
