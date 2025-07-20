import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { Observable, of, lastValueFrom } from 'rxjs';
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
		let { user } = await lastValueFrom(this.http.get<any>(url));
		return user;
	}
}
