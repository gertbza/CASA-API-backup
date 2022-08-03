import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LoggerService } from '@services/logger.service';
// import { StorageService } from 'app/core/services/storage.service';

@Injectable({
	providedIn: 'root',
})
export class ApiService {
	options;

	constructor(
		private http: HttpClient,
		private globals: GlobalsService,
		private logger: LoggerService // private storageService: StorageService
	) {
		this.options = {
			headers: {
				'Content-Type': 'application/json',
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
	}

	getData(endPoint: string): Observable<any> {
		const getUrl = this.globals.baseUrl + endPoint;
		return this.http.get(getUrl, this.options).pipe(catchError(this.handleError('getData', 'Error')));
	}

	// Add Supporting Docs
	addFiles(formData): Observable<any> {
		const options = {
			headers: {
				'x-access-token': this.globals.configData.tokenKey,
				'Content-Type': 'multipart/form-data',
			},
		};
		const postUrl = this.globals.baseUrl + '/stat/supportdocs';
		return this.http.post(postUrl, formData, this.options).pipe(catchError(this.handleError('addFiles', 'Error')));
	}

	postQuote(quote): Observable<any> {
		const options = {
			headers: {
				'Content-Type': 'application/json',
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
		const postUrl = this.globals.baseUrl + '/dyn/quotes';
		return this.http.post(postUrl, quote, options).pipe(catchError(this.handleError('postQuote', 'Error')));
	}

	// Submit Quote Offer
	postOffer(offer): Observable<any> {
		const options = {
			headers: {
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
		const postUrl = this.globals.baseUrl + '/dyn/offers';
		return this.http.post(postUrl, offer, options).pipe(catchError(this.handleError('postOffer', 'Error')));
	}

	// Accept Offer
	postOfferAcceptance(acceptance): Observable<any> {
		const options = {
			headers: {
				//"Content-Type": "application/json",
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
		const postUrl = this.globals.baseUrl + '/dyn/offers/accept';
		return this.http
			.post(postUrl, acceptance, options)
			.pipe(catchError(this.handleError('postOfferAcceptance', 'Error')));
	}

	// Initiate Transaction with Paygate
	paygatePost(data) {
		try {
			return this.http.post('https://secure.paygate.co.za/payweb3/initiate.trans', data, {
				responseType: 'text',
			});
		} catch (error) {
			this.handleError('addFiles', 'Error');
		}
	}

	// Error handler for response - in order to display no connection icon
	private handleError<T>(operation = 'operation', result?: T) {
		return (error: any): Observable<T> => {
			console.error(error);
			this.logger.debug(`${operation} failed: ${error.message}`);
			return of(result as T);
		};
	}

	async getBio(userId: number) {
		let url = this.globals.baseUrl + `/dyn/public/bio/${userId}`;
		const options = {
			headers: {
				'Content-Type': 'application/json',
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
		return await this.http.get(url, options).toPromise();
	}

	async getUserBio(userId){
		let url = this.globals.baseUrl + `/dyn/users/${userId}`;
		const options = {
			headers: {
				'Content-Type': 'application/json',
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
		let user = await this.http.get<any>(url, options).toPromise();
		this.logger.info('userBio', user.users);
		return user.users;
	}

	async postBio(userId: number, payload: any) {
		let url = this.globals.baseUrl + `/dyn/public/bio`;

		return await this.http.post(url, payload).toPromise();
	}

	async getEventDetails(eventId: number) {
		let url = this.globals.baseUrl + `/dyn/event/${eventId}`;

		// return await this.http.get(url)
		return {
			eventHTML: `<p style="text-align: 'center'; font-size: 30px;">HTML PREVIEW</p>
			<p style="text-align: 'center'; font-size: 20px;">Max-height set to 400px</p>
			<p style="text-align: 'center'; font-size: 16px;">Min height is automatically adjusted</p>
			<p>This html is hardcoded into api.service.ts in the getEventDetails() function. Just delete the hardcode AND uncemment the line directly above it to ge the correct information from the API</p>
			<p style="text-align: 'center'; font-size: 16px;">&nbsp;</p>
			<p style="text-align: 'center';">For official information and updates regarding COVID-19, visit the South African Department of Health's website at</p>
			<p style="text-align: 'center';"><a style="color: #657f59;" href="http://www.SAcoronavirus.co.za" rel="noopener">www.SACorononavirus.co.za</a></p>`,
			parentCongress: 'Clinical Management Congress',
			eventName: 'Clinical Management of Cervical Radiculapothy',
			startDate: '8 September 2022, 18:00',
			endDate: '8 September 2022, 19:00',
			maxAttendees: 50,
			contactName: 'Bridget Bromfield',
			contactNumber: '0123456789',
			venueAddress: '934 Andersen street, Arcadia, Pretoria, 0184',
			RSVPclosingDate: '31 March 2022, 18:00',
			RSVPstatus: false,
		};
	}
}
