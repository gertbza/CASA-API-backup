import { HttpClient } from '@angular/common/http';
import { PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { RestService } from '@services/rest.service';
import { GlobalsService } from './globals.service';
import { SendMessageComponent } from '@components/send-message/send-message.component';
import { PopupHelper } from '@utils/popup-helper';
import { MessageObj } from '@models/messageObj.model';
import { LoggerService } from '@services/logger.service';
import { ApiGatewayService } from './content-apis/api-gateway.service';
import { SimpleFilterPipe } from '../app/pipes/simple-filter.pipe';
import { lastValueFrom } from 'rxjs';

const helper = new JwtHelperService();
const TOKEN_KEY = 'jwt-token';

export interface IMessage {
	dateTimePosted: string;
	text: string;
	toId: Number[];
	fromId: number;
	messageTypeId: number;
}
@Injectable({
	providedIn: 'root',
})
export class MessagesService {
	toUser: number = null;

	private pipeFilter = new SimpleFilterPipe();
	private contactName = '';

	public messagesFromAPI: any[];
	public Messages = [];
	public contactSelected: boolean;
	term = '';

	// messages
	currentNumberLoadedPages: number = 0;

	url = this.globalsService.baseUrl;
	options = {
		headers: {
			'Content-Type': 'application/json',
			'x-access-token': this.globalsService.configData.tokenKey,
		},
	};

	constructor(
		private api: RestService,
		private globalsService: GlobalsService,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		private logger: LoggerService,
		private _api: ApiGatewayService,
		private httpClient: HttpClient,
		private globals: GlobalsService
	) {}

	// getMessages(credentials: { email: string; password: string }) {
	// 	const sendUrl = this.globals.baseUrl + '/auth/signin';
	// }

	// old function To-Do remove this
	// async getDataFromApi(): Promise<any> {
	// 	// Display loading indicator while waiting for http request to complete
	// 	// await this.popup.showLoading('Loading ...');

	// 	// Load the data
	// 	this.logger.log('TOKEN KEY FROM CONFIG DATA');
	// 	this.logger.log(this.globalsService.configData.tokenKey);
	// 	await this._api
	// 		.getMessages()
	// 		.then((response) => {
	// 			this.messagesFromAPI = response.messages;
	// 			this.logger.log(this.messagesFromAPI);
	// 			// this.logger.log('Cool');
	// 			this.convertMessagesObject(this.messagesFromAPI);
	// 			if (this.contactSelected) {
	// 				this.Messages = this.pipeFilter.transform(this.Messages, this.contactName, 'from_name,to_name');
	// 			}
	// 		})
	// 		.catch((err) => {
	// 			this.logger.log('COULD NOT GET MESSAGES');
	// 			this.logger.log(err);
	// 		});

	// 	//this.api.getData('/dyn/messages')
	// }

	// true,any = new message load
	// false,true = load next page
	// false,false = reload all messages
	async getMessages(newLoad: boolean, loadNextPage: boolean = false, event?) {
		let pageNumber: number;
		let noOfRows: number = 25;

		// load first page
		if (newLoad === true) {
			pageNumber = 0;
			noOfRows = 50;
			await this.getMessagePage(pageNumber, noOfRows).then((results) => {
				this.messagesFromAPI = results.messages;
				this.Messages = [];
			});

			// one page will have been loaded
			this.currentNumberLoadedPages = 1;
		} else {
			// load next page
			if (loadNextPage === true) {
				let tempArrayLength = 0;
				pageNumber = this.currentNumberLoadedPages;
				await this.getMessagePage(pageNumber, noOfRows).then((results) => {
					tempArrayLength = results.messages.length;
					this.messagesFromAPI = this.messagesFromAPI.concat(results.messages);
				});
				// add to the loaded pages
				if (tempArrayLength === 0) {
					this.popupHelper.showToast('Loaded all messages', 'success');
					event.target.disabled = true;
				} else {
					this.currentNumberLoadedPages += 1;
				}
			}
			// reload/refresh all pages currently loaded
			else {
				this.messagesFromAPI = [];
				for (let i = 0; i <= this.currentNumberLoadedPages; i++) {
					await this.getMessagePage(i, noOfRows).then((results) => {
						this.messagesFromAPI = this.messagesFromAPI.concat(results.messages);
					});
				}
			}
		}

		this.convertMessagesObject(this.messagesFromAPI);
		// this.Messages = [];
		if (this.contactSelected) {
			this.Messages = this.pipeFilter.transform(this.Messages, this.contactName, 'from_name,to_name');
		}
		this.logger.log(this.messagesFromAPI);
	}

	// function just to retrieve a page
	async getMessagePage(pageNumber: number, noOfRows: number) {
		try {
			return this.httpClient
				.get<any>(this.url + `/dyn/messages?page=${pageNumber}&rows=${noOfRows}`, this.options) //, this.options
				.toPromise();
		} catch (error) {
			this.popupHelper.showToast('Failed to get messages', 'danger');
			throw error;
		}
	}

	async newMessage(toUser?: number) {
		const popover = await this.popoverController.create({
			component: SendMessageComponent,
			componentProps: { toUser: toUser },
			cssClass: 'popover-width-large',
			translucent: true,
		});

		popover.onDidDismiss().then(async () => {
			await this.getMessages(true);
			// await this.getDataFromApi();
		});

		await popover.present();
	}

	async restrictToContact(searchedT: string) {
		this.contactSelected = true;
		this.contactName = searchedT;

		//Gets messages from API
		await this.getMessages(true);
		// await this.getDataFromApi();
	}

	getUser() {
		// return this.userData.getValue();
	}

	logout() {
		// this.storage.remove(TOKEN_KEY).then(() => {
		//   this.router.navigateByUrl('/');
		//   this.userData.next(null);
		// });
	}

	convertMessagesObject(apiData: any) {
		for (let obj in apiData) {
			this.Messages[obj] = {
				id: apiData[obj]['id'],
				timeStamp: apiData[obj]['dateTimePosted'],
				text: apiData[obj]['text'],
				messageType_id: apiData[obj]['messagetype']['id'],
				messageType_type: apiData[obj]['messagetype']['type'],
				from_id: apiData[obj]['from']['id'],
				from_name: apiData[obj]['from']['fname'] + ' ' + apiData[obj]['from']['lname'],
				from_fname: apiData[obj]['from']['fname'],
				from_lname: apiData[obj]['from']['lname'],
				from_systemUser: apiData[obj]['from']['systemUser'],
				to_id: apiData[obj]['to']['id'],
				to_name: apiData[obj]['to']['fname'] + ' ' + apiData[obj]['to']['lname'],
				to_fname: apiData[obj]['to']['fname'],
				to_lname: apiData[obj]['to']['lname'],
				to_systemUser: apiData[obj]['to']['systemUser'],
			};
		}
	}

	formatdate(date: string, time: boolean = true) {
		let varDate = new Date(date + 'Z').toUTCString();
		if (time) {
			return varDate.substring(5, 22);
		}
		return varDate.substring(5, 12) + varDate.substring(14, 16);
	}
	// async getImage(userId: number) {
	//   const url = this.globals.baseUrl + `/stat/profilepics/${userId}`;

	//   return await this.httpClient.get(url).toPromise();

	// }

	async sendMessage(newMessage: IMessage) {
		try {
			const url = this.globals.baseUrl + `/dyn/messages`;
			const body = newMessage;
			let response = await lastValueFrom(this.httpClient.post(url, body));
			if (response) {
				this.popupHelper.showToast('Message sent ...', 'success');
			}
		} catch (error) {
			this.popupHelper.showToast('Something went wrong. Message could not be sent ... ', 'danger');
			throw error;
		}
	}
}
