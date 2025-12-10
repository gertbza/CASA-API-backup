import { DecodeHtmlStringPipe } from 'app/pipes/decode-html-string.pipe';
import { DomSanitizer } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom, BehaviorSubject } from 'rxjs';
import { GlobalsService } from './globals.service';
import DOMPurify from 'dompurify';
import * as XLSX from 'xlsx';
import { formatDate } from '@angular/common';
import { formatISO } from 'date-fns';
import { FileService } from './file.service';

export interface BasicInfoType {
	id: number;
	userId: number;
	eventName: string;
	eventStatusId: number;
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

interface EventListType {
	id: number;
	eventName: string;
	startDate: string;
	parentEventId: number;
	endDate: string;
	maxAttendees: number;
	meetingLink: string;
	userId: number;
	rsvpDate: string;
	venueAddress: string;
	eventStatusId: number;
	event_status: {
		id: number;
		status: string;
		html_colour: string;
	};
	currentUserRegistered: string | null;
	currentUserPaid: string | null;
	currentUserSignedIn: string | null;
	currentUserSignedOut: string | null;
	currentUserPassedTest: string | null;
	canGetEventCPDCert: number;
	currentUserPrice: string;
	currentUserEventInCart: boolean;
	totalRegisteredUsers: number;
	noOfEventQuestions: number;
	userQuizAttempts: number;
}

export interface ChildEventType extends EventListType {}

export interface eventType extends EventListType {
	childEvents: ChildEventType[];
}

export interface eventCongressType {
	id: number;
	eventName: string;
	startDate: string;
	endDate: string;
	userId: number;
	rsvpDate: string;
	venueAddress: string;
}

export interface InvitedListType {
	title: string;
	fname: string;
	lname: string;
	idPassport: string;
	councilRegistrationNo: string;
	email: string;
	mobileNo: string;
}

export interface contactListType {
	id: number;
	title: string;
	fname: string;
	lname: string;
	idPassport: string;
	councilRegistrationNo: string;
	email: string;
	mobileNo: string;

	event_users: {
		signedIn: string;
		signedOut: string;
	}[];

	attended: number;
}

export interface attendanceType {
	id: number;
	title: string;
	fname: string;
	lname: string;
	idPassport: string;
	councilRegistrationNo: number;
	email: string;
	mobileNo: number;
	event_users: {
		registered: string;
		signedIn: string;
		signedOut: string;
	}[];
}

export interface errorRSVPSignInOUtType {
	result: {
		index: number;
		idPassport: string;
		attendance: boolean;
		errors: string[];
	}[];
	message: string;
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
	cpdRefNoClinical: string;
	cpdPointsClinical: number;
	cpdRefNoEthical: string;
	cpdPointsEthical: number;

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
	user?: {
		id: number;
		title: string;
		fname: string;
		lname: string;
	};
	bulkUpload: boolean;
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
		},
	];
}

export interface eventInfoViewOnly {
	id: number;
	eventName: string;
	// Note: use safe HTML as this have been through a dom purifier
	eventDescriptionHtml: string;
	eventDescriptionHtmlSafe: any;
	startDate: string;
	endDate: string;
	meetingLink: string;
	venueAddress: string;
	rsvpDate: string;
	maxAttendees: number;

	cpdRefNoClinical: string;
	cpdPointsClinical: number;
	cpdRefNoEthical: string;
	cpdPointsEthical: number;

	createdAt: string;
	updatedAt: string;
	eventStatusId: number;
	parentEventId: null;

	currentUserRegistered: string;
	currentUserPaid: string;
	currentUserSignedIn: string;
	currentUserSignedOut: string;
	currentUserPassedTest: string;
	currentUserPrice: string;
	currentUserEventInCart: boolean;
	totalRegisteredUsers: number;
	noOfEventQuestions: number;

	user?: {
		id: number;
		title: string;
		fname: string;
		lname: string;
		mobileNo: string;
	};
	parentEvent?: {
		id: number;
		eventName: string;
	};
}

export interface eventCPD {
	id: number;
	cpdRefNoClinical: string;
	cpdPointsClinical: number;
	cpdRefNoEthical: string;
	cpdPointsEthical: number;
	minimumScore: number;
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

export interface deleteEventTypes {
	message: string;
	result: number;
}

export interface getEventQuestions {
	id: number;
	question: string;
	answer1: string;
	answer2: string;
	answer3: string;
	answer4: string;
	answer5: string;
}
[];

export interface postMarkQuestions {
	eventId: number;
	answers: {
		questionId: number;
		submittedAnswer: number;
	}[];
}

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
	fname: string;
	mobileNo: string;
}

export interface EventCpdDetails {
	id: number;
	eventName: string;
	parentEventId: number | null;
	cpdRefNoClinical: string;
	totalPointsClinical: string;
	cpdRefNoEthical: string;
	totalPointsEthical: string;
	startDate: string;
	endDate: string;
	user?: {
		id: number;
		title: string;
		fname: string;
		lname: string;
		mobileNo: string;
	};
}

interface postEventToCartType {
	eventId: number;
	newItem?: boolean;
	forQuiz?: boolean;
}

@Injectable({
	providedIn: 'root',
})
export class EventService {
	eventName: string = '';
	signature = '';
	eventLogo = '';

	eventDetails: BehaviorSubject<eventInfo> = new BehaviorSubject(undefined);
	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService,
		private domSanitizer: DomSanitizer,
		private decodeHtmlStringPipe: DecodeHtmlStringPipe,
		private fileService: FileService
	) {}

	async getEventDetailsEditOnly(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events?eventId=${eventId}`;

			let { events } = await lastValueFrom(this.httpClient.get<{ events: eventInfo }>(url));

			// update time to ISO format with offset timezone for ion-datetime elements
			events.startDate = formatISO(new Date(events.startDate));
			events.endDate = formatISO(new Date(events.endDate));
			events.rsvpDate = formatISO(new Date(events.rsvpDate));

			// clean the blog code
			events.eventDescriptionHtmlSafe = this.domSanitizer.bypassSecurityTrustHtml(
				DOMPurify.sanitize(this.decodeHtmlStringPipe.transform(events.eventDescriptionHtml))
			);

			return events;
		} catch (error) {
			this.logger.error('event service - getEventDetails - error', error);
			this.popupHelper.showToast('Failed to get event details', 'danger');
			throw error;
		}
	}

	async getEventDetailsViewOnly(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events?eventId=${eventId}&viewOnly=true`;

			let { events } = await lastValueFrom(this.httpClient.get<{ events: eventInfoViewOnly }>(url));

			// update time to ISO format with offset timezone for ion-datetime elements
			events.startDate = formatISO(new Date(events.startDate));
			events.endDate = formatISO(new Date(events.endDate));
			events.rsvpDate = formatISO(new Date(events.rsvpDate));

			// clean the blog code
			events.eventDescriptionHtmlSafe = this.domSanitizer.bypassSecurityTrustHtml(
				DOMPurify.sanitize(this.decodeHtmlStringPipe.transform(events.eventDescriptionHtml))
			);

			return events;
		} catch (error) {
			this.logger.error('event service - getEventDetails - error', error);
			this.popupHelper.showToast('Failed to get event details', 'danger');
			throw error;
		}
	}

	async postBasicInfo(basicInfoData: Partial<BasicInfoType>) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events-basic-info`;

			basicInfoData.startDate = basicInfoData.startDate ? formatISO(new Date(basicInfoData.startDate)) : null;
			basicInfoData.endDate = basicInfoData.startDate ? formatISO(new Date(basicInfoData.endDate)) : null;
			basicInfoData.rsvpDate = basicInfoData.startDate ? formatISO(new Date(basicInfoData.rsvpDate)) : null;

			let { result } = await lastValueFrom(this.httpClient.post<{ result: BasicInfoType }>(url, basicInfoData));

			this.popupHelper.showToast('Information Successfully Saved ', 'success');

			return result;
		} catch (error) {
			this.logger.error('event service - postBasicInfo - error', error);
			this.popupHelper.showToast('Internal Error, failed to Save Information', 'danger');
			throw error;
		}
	}
	async postCPD(cpdFormData: eventCPD) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events-cpd`;

			// save CPD information
			let { result } = await lastValueFrom(this.httpClient.post<{ result: Array<number> }>(url, cpdFormData));

			if (result[0] !== 1) {
				throw new Error('CPD information or One or more questions failed to save');
			}

			return result;
		} catch (error) {
			this.logger.error('event service - postCPD - error', error);
			this.popupHelper.showToast('Internal Error, failed to Save Some Information', 'danger');
			throw error;
		}
	}
	async getEventsQuestion(eventId: number) {
		try {
			let questionsUrl = this.globalsService.baseUrl + `/dyn/events-question?eventId=${eventId}`;

			let { result } = await lastValueFrom(this.httpClient.get<{ result: getEventQuestions[] }>(questionsUrl));

			return result;
		} catch (error) {
			this.logger.error('event service - postQuestion - error', error);
			this.popupHelper.showToast('Failed to post question', 'danger');
			throw error;
		}
	}

	async postQuestion(question: eventQuestions) {
		try {
			let questionsUrl = this.globalsService.baseUrl + `/dyn/events-question`;

			let { result } = await lastValueFrom(
				this.httpClient.post<{ result: eventQuestions }>(questionsUrl, question)
			);

			return result;
		} catch (error) {
			this.logger.error('event service - postQuestion - error', error);
			this.popupHelper.showToast('Failed to post question', 'danger');
			throw error;
		}
	}

	async deleteQuestion(id: number) {
		try {
			let questionsUrl = this.globalsService.baseUrl + `/dyn/events-question?questionId=${id}`;

			let { message } = await lastValueFrom(this.httpClient.delete<{ message: string }>(questionsUrl));
			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('event service - deleteQuestion - error', error);
			this.popupHelper.showToast('Failed to deleteQuestion', 'danger');
			throw error;
		}
	}

	async postMarkQuestion(markQuestion: postMarkQuestions) {
		try {
			let questionsUrl = this.globalsService.baseUrl + `/dyn/events-question-mark`;

			let result = await lastValueFrom(
				this.httpClient.post<{ result: { passedTest: boolean }; message: string }>(questionsUrl, markQuestion)
			);

			if (result.result.passedTest) {
				this.popupHelper.showToast(result.message, 'success');
			} else {
				this.popupHelper.showToast(result.message, 'warning');
			}

			return result.result;
		} catch (error) {
			this.logger.error('event service - postQuestion - error', error);
			this.popupHelper.showToast('Failed to post question', 'danger');
			throw error;
		}
	}

	async publishEvent(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/publish-event?eventId=${eventId}`;
			let result = await lastValueFrom(this.httpClient.post<any>(url, null));

			this.popupHelper.showToast(result.message, 'success');

			return result;
		} catch (error) {
			this.logger.error('event service - publishEvent - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('Internal Error, failed to publish event', 'danger');
			}
			throw error;
		}
	}

	async disableEvent(eventId: number, disable: boolean) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/disable-event?eventId=${eventId}&disable=${disable}`;
			let result = await lastValueFrom(this.httpClient.post<any>(url, null));

			this.popupHelper.showToast(result.message, 'success');

			return result;
		} catch (error) {
			this.logger.error('event service - disableEvent - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('Failed to disable event', 'danger');
			}

			throw error;
		}
	}

	async deleteEvent(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/event?eventId=${eventId}`;

			let result = await lastValueFrom(this.httpClient.delete<any>(url));

			this.popupHelper.showToast('Successfully deleted event.', 'success');
		} catch (error) {
			this.logger.error('event service - deletedEvent - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('Failed to deleted event', 'danger');
			}

			throw error;
		}
	}

	async getEventList(page: number, rows: number, eventPeriod: eventPeriodOptions, search: string = null) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events?page=${page}&rows=${rows}`;
			if (eventPeriod) {
				url += `&events=${eventPeriod}`;
			}
			if (search) {
				url += `&search=${search}`;
			}

			this.logger.info('event service - getEventList -request URL', url);

			let { events } = await lastValueFrom(this.httpClient.get<{ events: eventType[] }>(url));

			return events;
		} catch (error) {
			this.logger.error('event service - getEventList - error', error);
			this.popupHelper.showToast('Failed to get event list', 'danger');
			throw error;
		}
	}

	async getCongressList(includeParentId: number = null) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events-congress-list`;
			// this is to get a parent event details when the parent has moved into the past
			if (includeParentId) {
				url += `?includeParentId=${includeParentId}`;
			}

			let { events } = await lastValueFrom(this.httpClient.get<{ events: eventCongressType[] }>(url));

			// update time to ISO format with offset timezone
			for (let event of events) {
				event.startDate = formatISO(new Date(event.startDate));
				event.endDate = formatISO(new Date(event.endDate));
				event.rsvpDate = formatISO(new Date(event.rsvpDate));
			}

			return events;
		} catch (error) {
			this.popupHelper.showToast('Failed to get congress list', 'danger');
			throw error;
		}
	}
	async getRoles() {
		let url = this.globalsService.baseUrl + `/dyn/roles`;
		try {
			let { result } = await lastValueFrom(this.httpClient.get<any>(url));
			this.logger.log('all users', result);
			return result;
		} catch (error) {
			this.logger.error('event service - getRoles - error', error);
			this.popupHelper.showToast('Internal Error, failed to roles', 'danger');
			throw error;
		}
	}
	async getContactList() {
		try {
			let url = this.globalsService.baseUrl + `/dyn/users?eventManagers=true`;
			let { users } = await lastValueFrom(this.httpClient.get<{ users: contactList[] }>(url));
			return users;
		} catch (error) {
			this.logger.error('event service - getContactList - error', error);
			this.popupHelper.showToast('Failed to get contacts list', 'danger');
			throw error;
		}
	}

	async rsvpUser(eventId: number, userId: number) {
		try {
			let url =
				this.globalsService.baseUrl +
				`/dyn/link-event-user?eventId=${eventId}&userId=${userId}&registered=true`;

			let response = await lastValueFrom(this.httpClient.post<any>(url, {}));

			this.popupHelper.showToast(response?.message, 'success');

			return response;
		} catch (error) {
			this.logger.log('The user registration failed' + error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('Failed to register you for the event.', 'danger');
			}
			throw error;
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

	async signInUser(eventId: number, userId: number, meetingIdSignIn: string) {
		try {
			let url =
				this.globalsService.baseUrl +
				`/dyn/link-event-user?eventId=${eventId}&userId=${userId}&meetingIdSignIn=${meetingIdSignIn}&signedIn=true`;
			let { message } = await lastValueFrom(this.httpClient.post<any>(url, {}));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('event service - signInUser - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('You could not be signed in', 'danger');
			}
			throw error;
		}
	}

	async signOutUser(eventId: number, userId: number, meetingIdSignOut: string) {
		try {
			let url =
				this.globalsService.baseUrl +
				`/dyn/link-event-user?eventId=${eventId}&userId=${userId}&meetingIdSignOut=${meetingIdSignOut}&signedOut=true`;
			let { message } = await lastValueFrom(this.httpClient.post<any>(url, {}));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('event service - signOutUser - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('You could not be signed out', 'danger');
			}
			throw error;
		}
	}

	//get all the users who rsvp'd for an event
	async getAllInvitesUsers(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/invited-users-event?eventId=${eventId}`;
			let { result } = await lastValueFrom(this.httpClient.get<{ result: InvitedListType[] }>(url));
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to get RSVPed users.', 'danger');
			throw error;
		}
	}

	//get all the users who rsvp'd for an event
	async getAllRSVPdUsers(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/rsvp-users-event?eventId=${eventId}`;
			let { result } = await lastValueFrom(this.httpClient.get<{ result: contactListType[] }>(url));
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to get RSVPed users.', 'danger');
			throw error;
		}
	}

	//get all the users who attended an event
	async getAllEventAttendees(eventId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/attended-users-event?eventId=${eventId}`;
			let { result } = await lastValueFrom(this.httpClient.get<{ result: attendanceType[] }>(url));
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to get event attendees.', 'danger');
			throw error;
		}
	}

	//get all the users who attended an event
	async postUpdatedAttendedList(eventId: number, file: File) {
		try {
			let form = new FormData();

			form.append('eventId', eventId.toString());
			form.append('attendance', file);

			let url = this.globalsService.baseUrl + `/dyn/event-user-signin-by-file`;
			let { result } = await lastValueFrom(this.httpClient.post<{ result: errorRSVPSignInOUtType[] }>(url, form));

			this.popupHelper.showToast('Successfully processed attendance list.', 'success', { duration: 0 });

			return result;
		} catch (error) {
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger', { duration: 0 });
			} else {
				this.popupHelper.showToast('Failed to upload attendees.', 'danger', { duration: 0 });
			}
			throw error;
		}
	}

	async convertInvitedToExcel(eventId: number) {
		let list = await this.getAllInvitesUsers(eventId);
		if (list.length === 0) {
			list = [
				{
					title: 'Mr',
					fname: 'Example first name',
					lname: 'Example last name',
					idPassport: '12345678abc',
					councilRegistrationNo: '12345678abc',
					email: 'eg@example.com',
					mobileNo: '+27234567890',
				},
			];
		}
		let excelFile: any[] = [];
		for (const item of list) {
			excelFile.push({
				Title: item.title,
				'First name': item.fname,
				'Last name': item.lname,
				'Passport number': item.idPassport,
				'Council registration number': item.councilRegistrationNo,
				'Email address': item.email,
				'Mobile number': item.mobileNo,
			});
		}
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `Import`);

		// Write workbook to File
		const base64String = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
		const base64 = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64String}`;

		// Save File
		this.fileService.downloadFile(base64, `Invite List-${eventId}-${this.getDate()}.xlsx`);
	}

	async convertRSVPToExcel(eventId: number) {
		let list = await this.getAllRSVPdUsers(eventId);
		if (list.length === 0) {
			return this.popupHelper.showToast('No users to export', 'warning');
		}
		let excelFile: any[] = [];
		for (const item of list) {
			excelFile.push({
				Title: item.title,
				'First name': item.fname,
				'Last name': item.lname,
				'Passport number': item.idPassport,
				'Council registration number': item.councilRegistrationNo,
				'Email address': item.email,
				'Mobile number': item.mobileNo,
				'Sign in': item.event_users[0].signedIn
					? formatDate(item.event_users[0].signedIn, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200')
					: '',
				'Sign out': item.event_users[0].signedOut
					? formatDate(item.event_users[0].signedOut, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200')
					: '',
				Attended: item.attended === 1 ? true : false,
			});
		}
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `Event ${eventId} Import`);

		// Write workbook to File
		const base64String = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
		const base64 = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64String}`;

		// Save File
		this.fileService.downloadFile(base64, `RSVP-${eventId}-${this.getDate()}.xlsx`);
	}

	async convertAttendeesToExcel(eventId: number) {
		let list = await this.getAllEventAttendees(eventId);
		if (list.length === 0) {
			return this.popupHelper.showToast('No users to export', 'warning');
		}
		let excelFile: any[] = [];
		for (const item of list) {
			excelFile.push({
				Title: item.title,
				'First name': item.fname,
				'Last name': item.lname,
				'Passport number': item.idPassport,
				'Council registration number': item.councilRegistrationNo,
				'Email address': item.email,
				'Mobile number': item.mobileNo,
				'Sign in': formatDate(item.event_users[0].signedIn, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200'),
				'Sign out': formatDate(item.event_users[0].signedOut, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200'),
			});
		}
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `Event ${eventId} Import`);

		// Write workbook to File
		const base64String = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
		const base64 = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64String}`;

		// Save File
		this.fileService.downloadFile(base64, `Attendance Register-${eventId}-${this.getDate()}.xlsx`);
	}

	async getEventCpdDetails(eventId: number, preview): Promise<EventCpdDetails> {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events-cpd-certificate?eventId=${eventId}&preview=${preview}`;
			let { events } = await lastValueFrom(this.httpClient.get<{ events: EventCpdDetails }>(url));
			return events;
		} catch (error) {
			this.logger.error('event service - getEventCpdDetails - error', error);
			this.popupHelper.showToast('Failed to get event CPD details', 'danger');
			throw error;
		}
	}

	getDate() {
		return formatDate(new Date(), 'yyyyMMdd', 'en-SA', '+0200');
	}

	async postEventToCart(data: postEventToCartType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/add-event-to-cart`;
			let { message } = await lastValueFrom(this.httpClient.post<{ message: string }>(url, data));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('cart service - postEventToCart - error', error);
			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}

	// ==================== events functions ===================

	async rsvpClicked(event: eventType | ChildEventType | eventInfoViewOnly, parentEvent?: eventType) {
		if (event.currentUserRegistered) {
			this.popupHelper.showToast('You have registered for this event already', 'success');
		} else {
			if (await this.checkIfEventNeedsPayment(parentEvent ? parentEvent : event)) return;

			let description = 'Will you attend the meeting?';

			let confirm = await this.popupHelper.showConfirmReturnTrueFalse(
				'Confirm attending event',
				description,
				'Accept',
				'Decline'
			);
			this.logger.log('Attempt pop up' + confirm);

			if (confirm) {
				let result = await this.rsvpUser(event.id, this.globalsService.configData.userId);
				if (this.eventNeedsPayment(parentEvent ? parentEvent : event)) {
					event.currentUserEventInCart = true;
				} else {
					event.currentUserRegistered = new Date().toISOString();
				}
			}
		}
	}

	// ================== Validation functions ==================

	eventNeedsPayment(event: eventType | ChildEventType | eventInfoViewOnly): boolean {
		return (
			event?.currentUserPrice &&
			Number(event.currentUserPrice) > 0 &&
			!event?.currentUserPaid &&
			!('currentUserParentEventPaid' in event && event.currentUserParentEventPaid)
		);
	}

	userNotAllowedToRegister(event: eventType | eventType['childEvents'][0] | eventInfoViewOnly) {
		return (
			event?.eventStatusId === 1 ||
			event?.eventStatusId === 3 ||
			event?.currentUserRegistered ||
			event?.currentUserEventInCart ||
			(event?.maxAttendees && event?.totalRegisteredUsers >= event?.maxAttendees) ||
			this.checkIfDateIsOlderThanNow(event?.rsvpDate)
		);
	}

	checkIfDateIsOlderThanNow(date: string) {
		return new Date(date).getTime() < new Date().getTime();
	}

	async checkIfEventNeedsPayment(
		event: eventType | eventInfoViewOnly | ChildEventType,
		forQuiz: boolean = false
	): Promise<Boolean> {
		// check if the user has paid if there is a price
		if (this.eventNeedsPayment(event)) {
			let confirm = await this.popupHelper.showConfirmReturnTrueFalse(
				'Add event to cart',
				'Please note this event has a cost associated with it. Would you like to add this event to your cart in the Store page?',
				'Accept',
				'Decline'
			);
			this.logger.log('Attempt pop up' + confirm);

			if (confirm) {
				await this.postEventToCart({ eventId: event.id, forQuiz: forQuiz });
				event.currentUserEventInCart = true;
			}
			return true;
		}
		return false;
	}
}
