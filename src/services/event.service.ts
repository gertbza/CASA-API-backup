import { DecodeHtmlStringPipe } from 'app/pipes/decode-html-string.pipe';
import { DomSanitizer } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom, BehaviorSubject } from 'rxjs';
import { GlobalsService } from './globals.service';
import DOMPurify from 'dompurify';

export interface BasicInfoType {
	id: number;
	userId: number;
	eventName: string;
	startDate: string;
	endDate: string;
	meetingLink: string;
	venueAddress: string;
	rsvpDate: string;
	maxAttendees: number;
	costForMember: number;
	costForNonMember: number;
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
	currentUserRegistered: boolean;
}

export interface eventInfo {
	id: number;
	eventName: string;
	// Note: use safe HTML as this have been through a dom purifier
	eventDescriptionHtml: string;
	eventDescriptionHtmlSafe: any;
	startDate: string;
	endDate: string;
	meetingLink: string;
	meetingIdSignIn: string;
	meetingIdSignOut: string;
	venueAddress: string;
	rsvpDate: string;
	maxAttendees: number;
	costForMember: number;
	costForNonMember: number;
	costForStudents: number;
	costForWebinar: number;
	cpdRefNo: string;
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
	eventQuestions: [
		{
			id: number;
			eventId: number;
			question: string;
			answer1: string;
			answer2: string;
			answer3: string;
			answer4: string;
			answer5: string;
			correct: number;
			createdAt: Date;
			updatedAt: Date;
		}
	];
}

export interface eventCPD {
	id: number;
	cpdRefNo: string;
	cpdPoints: number;
}
export interface eventQuestions {
	id: number;
	eventId: number;
	question: string;
	correct: number;
	answer1: string;
	answer2: string;
	answer3: string;
	answer4: string;
	answer5: string;
}
[];
interface postEventDescriptionType {
	id: number;
	eventDescriptionHtml: string;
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
	eventDetails: BehaviorSubject<eventInfo> = new BehaviorSubject(null);
	postBasicInfoResults: BasicInfoType;
	eventQuestions: any;
	eventAnswers: string[];
	errorCode: any;
	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService,
		private domSanitizer: DomSanitizer,
		private decodeHtmlStringPipe: DecodeHtmlStringPipe
	) {}

	async getEventDetails(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events?eventId=${eventId}`;
			//test;
			let info = await lastValueFrom(this.httpClient.get<{ events: eventInfo }>(url));
			this.eventDetails.next(info.events);

			// clean the blog code
			this.eventDetails.value.eventDescriptionHtmlSafe = this.domSanitizer.bypassSecurityTrustHtml(
				DOMPurify.sanitize(this.decodeHtmlStringPipe.transform(this.eventDetails.value.eventDescriptionHtml))
			);

			this.eventQuestions = this.eventDetails.value.eventQuestions.map((question) => question.question);
			for (let i = 1; i < 6; i++) {
				this.eventAnswers = this.eventDetails.value.eventQuestions.map((answer) => answer.answer1);
			}
			return this.eventDetails.value;
		} catch (error) {
			this.logger.error('event service - getEventDetails - error', error);
			this.popupHelper.showToast('Failed to get event details', 'danger');
			throw error;
		}
	}

	async postBasicInfo(basicInfoData: BasicInfoType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events-basic-info`;
			let info = this.httpClient.post<{ info: BasicInfoType }>(url, basicInfoData).subscribe((data) => {
				data.info == basicInfoData;
			});

			if (info) {
				this.popupHelper.showToast('Information Successfully Saved ', 'success');
				return true;
			} else {
				this.popupHelper.showToast('failed to Save Information', 'danger');
				return false;
			}
		} catch (error) {
			this.logger.error('event service - postBasicInfo - error', error);
			this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
			throw error;
		}
	}
	async postCPD(cpdFormData) {
		try {
			let promiseArray = [];

			let url = this.globalsService.baseUrl + `/dyn/events-cpd`;
			let eventcpd: eventCPD = {
				id: this.eventDetails.value.id,
				cpdRefNo: cpdFormData.event_number,
				cpdPoints: cpdFormData.cpd_points,
			};

			// save CPD information
			promiseArray.push(lastValueFrom(this.httpClient.post<{ cpdinfo: eventCPD }>(url, eventcpd)));

			for (const question of cpdFormData.questions) {
				let eventQuestions: eventQuestions = {
					id: question.id,
					eventId: this.eventDetails.value.id,
					question: question.question,
					answer1: question.answer1,
					answer2: question.answer2,
					answer3: question.answer3,
					answer4: question.answer4,
					answer5: question.answer5,
					correct: question.correct,
				};

				let questionsUrl = this.globalsService.baseUrl + `/dyn/events-question`;
				promiseArray.push(
					lastValueFrom(this.httpClient.post<{ cpdQuestions: eventQuestions }>(questionsUrl, eventQuestions))
				);
			}

			let results = await Promise.all(promiseArray);
			for (const item of results) {
				if (item.result[0] !== 1) {
					throw new Error('CPD information or One or more questions failed to save');
				}
			}
			this.popupHelper.showToast('Information Successfully Saved ', 'success');
		} catch (error) {
			this.logger.error('event service - postCPD - error', error);
			this.popupHelper.showToast('Internal Error, failed to Save Some Information', 'danger');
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

	async rsvpUser(eventId: string, userId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/link-event-user?eventId=${eventId}&userId=${userId}`;
			//do http fetch
			let data = {
				eventId: eventId,
				userId: userId,
			};
			let header = {
				headers: {
					//just incase
					'Content-Type': 'application/json',
					'x-access-token': this.globalsService.configData.tokenKey,
				},
			};

			let response = await this.httpClient.post<any>(url, data).subscribe({
				next: (data) => {
					this.logger.log(data.status);
					this.popupHelper.showToast('You have been registered for the event successfully', 'success');
					return true;
				},
				error: (error) => {
					if (error.status === 400) {
						this.popupHelper.showToast(error.error.errors, 'danger');
						throw error.message;
					} else {
						this.popupHelper.showToast(
							'You could not be registered. Please make sure you are online and try again.',
							'danger'
						);
						throw error.message;
					}
				},
			});
			return true;
		} catch (error) {
			this.logger.log('The user registration failed' + error);
			throw error;
			// return false;
		}
	}
	async postEventDescription(postData: postEventDescriptionType) {
		try {
			let url = this.globalsService.baseUrl + '/dyn/events-description';

			let { result } = (await lastValueFrom(this.httpClient.post(url, postData))) as { result: number[] };

			if (result[0] !== 1) {
				throw new Error('Invalid response from post event description');
			}
			this.popupHelper.showToast('Description successfully saved ', 'success');
		} catch (error) {
			this.logger.error('event service - postEventDescription - error', error);
			this.popupHelper.showToast('Failed to upload event description', 'danger');
			throw error;
		}
	}
}
