import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GlobalsService } from './globals.service';
import { PopupHelper } from '@utils/popup-helper';
import { MessageObj } from '@models/messageObj.model';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';

export interface IMessage {
	dateTimePosted: string;
	text: string;
	toId: Number[];
}

export interface UserType {
	id: number;
	title: string;
	fname: string;
	lname: string;
}

@Injectable({
	providedIn: 'root',
})
export class MessagesService {
	toUser: number = null;

	public Messages = [];
	public contactSelected: UserType | null = null;

	constructor(
		private globalsService: GlobalsService,
		private popupHelper: PopupHelper,
		private logger: LoggerService,
		private httpClient: HttpClient
	) {}

	// function just to retrieve a page
	async getMessages(page: number, rows: number, search?: string): Promise<MessageObj[]> {
		try {
			let url = new URL(this.globalsService.baseUrl + `/dyn/messages?page=${page}&rows=${rows}`);
			if (this.contactSelected) {
				url.searchParams.append('userId', this.contactSelected.id.toString());
			}
			if (search) {
				url.searchParams.append('search', search.toString());
			}
			let { messages } = await lastValueFrom(this.httpClient.get<{ messages: MessageObj[] }>(url.href));
			return messages;
		} catch (error) {
			this.popupHelper.showToast('Failed to get messages', 'danger');
			this.logger.error('MessagesService: Error getting messages', error);
			throw error;
		}
	}

	async sendMessage(newMessage: IMessage) {
		try {
			const url = this.globalsService.baseUrl + `/dyn/messages`;
			const body = newMessage;
			let response = await lastValueFrom(this.httpClient.post(url, body));
			if (response) {
				this.popupHelper.showToast('Message sent ...', 'success');
			}
		} catch (error) {
			this.popupHelper.showToast('Something went wrong. Message could not be sent ... ', 'danger');
			this.logger.error('MessagesService: Error sending message', error);
			throw error;
		}
	}

	async getMessageUserList(page?: number, rows?: number, search?: string): Promise<UserType[]> {
		try {
			const url = new URL(this.globalsService.baseUrl + `/dyn/messages-users-list`);

			if (page >= 0) url.searchParams.append('page', page.toString());
			if (rows >= 0) url.searchParams.append('rows', rows.toString());
			if (search) {
				url.searchParams.append('search', search);
			}

			let { users } = await lastValueFrom(this.httpClient.get<{ users: UserType[] }>(url.href));

			return users;
		} catch (error) {
			this.popupHelper.showToast('Something went wrong. Failed to get user list.', 'danger');
			this.logger.error('MessagesService: Error getting message user list', error);
			throw error;
		}
	}
}
