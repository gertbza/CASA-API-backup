import {
	HttpEvent,
	HttpInterceptor,
	HttpHandler,
	HttpRequest,
	HttpResponse,
	HttpErrorResponse,
	HttpHeaders,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map, retry, catchError } from 'rxjs/operators';
import { AlertController, LoadingController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from './globals.service';
import { environment } from 'environments/environment';

@Injectable({
	providedIn: 'root',
})
export class HttpErrorInterceptor implements HttpInterceptor {
	httpStatus = true;
	requestCounter: number = 0; // Used to count requests and responses to manage loading spinner
	loader: any;
	headers: any;
	disableLoader = false;

	constructor(
		private alertCtrl: AlertController,
		public loadingCtrl: LoadingController,
		private globalsService: GlobalsService,
		private logger: LoggerService
	) {}

	intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		if (request instanceof HttpRequest) {
			if (this.disableLoader) this.showLoader();
			this.disableLoader = false;

			this.logger.debug('Http interceptor request received ---<<<', request);

			var modifyRequest = request.clone();
			// Modify REQUEST if required
			if (
				request.url.includes('casa-app.co.za') ||
				request.url.includes('localhost') ||
				request.url.includes('san-wa-dev-casa-api') ||
				request.url.includes('san-wa-prod-casa-api') ||
				request.url.includes(environment.baseUrl)
			) {
				try {
					// Add headers to request (including access token)
					modifyRequest = request.clone({ headers: this.setHttpHeaders(request) });
				} catch (error) {
					this.logger.error('Http Interceptor invalid headers have been set', error);
					throw error;
				}
			}

			this.logger.debug('Http Interceptor modify request setHttpHeaders', modifyRequest);

			// return http request
			return next.handle(modifyRequest).pipe(
				// timeout(5000),
				retry(0),
				// Handle successful transactions
				map((event: HttpEvent<any>) => {
					if (event instanceof HttpResponse) {
						this.logger.debug('Http interceptor - response --->>>', event);
						this.dismissLoader();
					}
					return event;
				}),

				catchError((error: HttpErrorResponse) => {
					this.dismissLoader();
					this.logger.error(
						'Http interceptor error ---!!!',
						error.statusText,
						error.status,
						error.message,
						error
					);
					let errorMessage = '';
					if (error.error instanceof ErrorEvent) {
						// client-side error
						errorMessage = `Error: ${error.error.message}`;
						this.logger.error('Interceptor - Client side error', errorMessage);
					} else {
						// server-side error
						errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
						this.logger.error('Interceptor - Server side error', errorMessage);
					}
					return throwError(error);
				})
			);
		}
	}

	// Handle async process to getAuthToken
	setHttpHeaders(request: HttpRequest<any>): HttpHeaders {
		let modifyHeaders: HttpHeaders = request.headers;

		if (this.globalsService.configData.tokenKey && !modifyHeaders.has('x-access-token')) {
			modifyHeaders = modifyHeaders.set('x-access-token', this.globalsService.configData.tokenKey);
		}

		return modifyHeaders;
	}

	async createAlert(errorMessage: any) {
		const alert = await this.alertCtrl.create({
			header: 'Error',
			message: errorMessage,
			buttons: ['OK'],
		});
		await alert.present();
	}

	async createLoader() {
		this.loader = await this.loadingCtrl.create({
			message: 'Loading ...',
			duration: 2000, // TODO - Interim fix because loader is not always dismissed
			// showBackdrop: false,
			// translucent: false
		});
	}

	async showLoader() {
		this.requestCounter++;
		this.logger.debug('Http Interceptor requestCounter +', this.requestCounter);

		if (!this.loader) await this.createLoader();
		this.loader.present();
	}

	// TODO - loader sometimes does not dismiss!!!!!!!!
	async dismissLoader() {
		// Decrease counter. If 0 all requests have been handled and spinner can stop
		this.requestCounter > 0 ? this.requestCounter-- : 0;
		this.logger.debug('Http Interceptor requestCounter -', this.requestCounter);

		if (this.requestCounter === 0 && this.loader) {
			await this.loader.dismiss();
			this.loader = null;
		}
	}
}
