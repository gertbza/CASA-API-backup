import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { formatDate } from '@angular/common';
import { lastValueFrom } from 'rxjs';

export interface IQuestionAndAnswer {
	id: number,
    order: number,
	question: string,
    answer: string
}
@Injectable({
	providedIn: 'root',
})
export class HelpdeskService {
	selectedTicketId: number;
	selectedTicketUserId: number;
	getTicketsResults = [];
	getTicketsResultsById: any = {};
	postHelpRequestResults: any = {};
	allUserMessages = [];
	managementUsersResults = [];
	helpdeskStatusesResults = [];

	loadDataOnLoad = false;
	directToRequestHelperPage = false;

	dataloaded = false;

	constructor(
		private httpClient: HttpClient,
		private globalsService: GlobalsService,
		private logger: LoggerService,
		private popupHelper: PopupHelper
	) {}

	url = this.globalsService.baseUrl;
	options = {
		headers: {
			'Content-Type': 'application/json',
			'x-access-token': this.globalsService.configData.tokenKey,
		},
	};

	// this returns all tickets on the server for the current user
	async getHelpTickets() {
		try {
			let results = await this.httpClient.get<any>(this.url + '/dyn/get-tickets', this.options).toPromise();
			this.getTicketsResults = results.helpdesk;

			for (const item of this.getTicketsResults) {
				item.date = formatDate(item.createdAt, 'd MMMM y', 'en-SA', '+0200');
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to get tickets', 'danger');
			throw error;
		}
	}

	// the will retrieve a ticket for a specific ticket id
	async getHelpTicketsById(id: number) {
		try {
			let results = await this.httpClient.get<any>(this.url + `/dyn/get-ticket/${id}`, this.options).toPromise();
			this.getTicketsResultsById = results.helpdesk;
		} catch (error) {
			this.popupHelper.showToast('Failed to load ticket data', 'danger');
			throw error;
		}
	}

	// this will send a new ticket to the server to be stored
	async postHelpRequest(ticketDetails) {
		let success = false;
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/dyn/add-ticket', ticketDetails, this.options)
				.toPromise();
			this.postHelpRequestResults = results.result;
			success = true;
		} catch (error) {
			this.popupHelper.showToast('Failed to submit help request', 'danger');
			throw error;
		}
		return success;
	}

	// this is used for assigning a ticket id to another user id.
	async postAssignTicketToUser(ticketId: number, userId: number) {
		let postData = {
			helpdeskTicketId: ticketId,
			assignedUserId: userId,
		};
		let success = false;
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/dyn/assign-ticket', postData, this.options)
				.toPromise();
			if (results.result[0] === 1) {
				success = true;
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to assign ticket', 'danger');
			throw error;
		}
		return success;
	}

	// this is used to link the notes to a specific ticket number
	async postNoteToTickets(note: string, ticketId: number) {
		let postData = {
			note: note,
			helpdeskTicketId: ticketId,
		};
		let success = false;
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/dyn/add-ticket-note', postData, this.options)
				.toPromise();
			// this.postHelpRequestResults = results.result;
			success = true;
		} catch (error) {
			this.popupHelper.showToast('Failed to save note', 'danger');
			throw error;
		}
		return success;
	}

	// get the relevant message to show on the help request page
	async getMessagesForSpecificUser(ticketUserId: number, fromDate: string, toDate: string = '') {
		let optionalString = '';
		if (toDate !== '') {
			optionalString = '&toDate=true';
		}

		try {
			let results = await this.httpClient
				.get<any>(
					this.url +
						`/dyn/ticket-messages?ticketUserId=${ticketUserId}&fromDate=${fromDate}${optionalString}`,
					this.options
				)
				.toPromise();
			this.allUserMessages = results.messages;
		} catch (error) {
			this.popupHelper.showToast('Failed to get messages', 'danger');
			throw error;
		}
	}

	// get the sambra users for the option to assign the ticket to another user
	async getManagementUsers() {
		let success = false;
		try {
			let results = await this.httpClient
				.get<any>(this.url + '/stat/sambra-management', this.options)
				.toPromise();
			this.managementUsersResults = results.users;
			success = true;
		} catch (error) {
			this.popupHelper.showToast('Failed to get users', 'danger');
			throw error;
		}
		return success;
	}

	// get the hlepdesk status options
	async getHelpDeskUpdateOptions() {
		try {
			let results = await this.httpClient
				.get<any>(this.url + '/stat/helpdesk-statuses', this.options)
				.toPromise();
			this.helpdeskStatusesResults = results.result;
			// success = true;
		} catch (error) {
			this.popupHelper.showToast('Failed to load status options', 'danger');
			throw error;
		}
	}

	// Assign helpdesk ticket to a different status
	async postSelectedHelpDeskStatus(helpDeskId: number, selectedOptionId: number) {
		let postData = {
			helpdeskStatusId: selectedOptionId,
		};
		try {
			let results = await this.httpClient
				.post<any>(this.url + `/dyn/tickets/${helpDeskId}/helpdesk-status`, postData, this.options)
				.toPromise();
			// this shows toast depending if updating helpdesk status was successful
			if (results.result[0] === 1) {
				this.popupHelper.showToast('Successfully saved helpdesk status', 'success');
				return true;
			} else {
				this.popupHelper.showToast('Failed to save status', 'danger');
				return false;
			}
			// this.postHelpRequestResults = results.result;
		} catch (error) {
			this.popupHelper.showToast('Failed to save status', 'danger');
			throw error;
		}
	}

	//get the FAQ questions
	async getFAQs() {
		try {
			let url = this.globalsService.baseUrl + '/stat/faq';
			let { result } = await lastValueFrom(this.httpClient.get<{ result: IQuestionAndAnswer[] }>(url));
			this.logger.log('FAQList', result);
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to load FAQ questions' + error, 'danger');
			throw error;
		}
	}
}
