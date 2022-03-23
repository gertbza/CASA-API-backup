import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { NGXLogger } from 'ngx-logger';
// import { StorageService } from 'app/core/services/storage.service';

@Injectable({
	providedIn: 'root',
})
export class ApiService {
	options;

	constructor(
		private http: HttpClient,
		private globals: GlobalsService,
		private logger: NGXLogger
	) // private storageService: StorageService
	{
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
				"Content-Type": "application/json",
				'x-access-token': this.globals.configData.tokenKey,
			},
		};
		return await this.http.get(url, options).toPromise();
	}

	async postBio(userId: number, payload: any) {
		let url = this.globals.baseUrl + `/dyn/public/bio`;

		return await this.http.post(url, payload).toPromise();
	}
}
