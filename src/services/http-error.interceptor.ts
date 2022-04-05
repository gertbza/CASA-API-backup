import {
	HttpEvent,
	HttpInterceptor,
	HttpHandler,
	HttpRequest,
	HttpResponse,
	HttpErrorResponse,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError, from } from 'rxjs';
import { map, retry, catchError, timeout } from 'rxjs/operators';
import { AlertController, LoadingController } from '@ionic/angular';
// import { LoginPageRoutingModule } from '@pages/login/login-routing.module';
import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';
import { GlobalsService } from './globals.service';
// import { url } from 'inspector';
import { OnlineStatusService, OnlineStatusType } from 'ngx-online-status';
import { Storage } from '@ionic/storage-angular';
import { StorageService } from 'app/core/services/storage.service';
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
		// private popupHelper: PopupHelper,
		private globalsService: GlobalsService,
		private logger: NGXLogger,
		private onlineStatusService: OnlineStatusService,
		private storage: StorageService
	) {}
	status: OnlineStatusType; //Enum provided by ngx-online-status
	onlineStatusCheck: any = OnlineStatusType;

	intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
		if (request instanceof HttpRequest) {
			if (this.disableLoader) this.showLoader();
			this.disableLoader = false;

			this.logger.debug('Http interceptor request received', request);

			// Modify REQUEST if required
			if (
				request.url.includes('casa-app.co.za') ||
				request.url.includes('localhost') ||
				request.url.includes('san-wa-dev-casa-api')
			) {
				this.checkNetworkConnection(request.url);
				this.headers = this.setHttpHeaders(request, next);
				this.logger.debug('Http interceptor setHttpHeaders', this.headers);
			} else {
				this.headers = next.handle(request).toPromise();
			}

			// Process request and handles RESPONSE
			return from(this.headers).pipe(
				retry(0),
				// timeout(3000),
				catchError((error: HttpErrorResponse) => {
					this.logger.error('Http interceptor - error', error);
					let errorMessage = '';
					if (error.error instanceof ErrorEvent) {
						// client-side error (ErrorEvent)
						errorMessage = `Error: ${error.error.message}`;
						this.logger.debug('Interceptor - Client side error', errorMessage);
					} else {
						// server-side error
						errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
						this.logger.debug('Interceptor - Server side error', errorMessage);
					}

					this.dismissLoader();
					//   this.popupHelper.dismissLoading();
					// this.popupHelper.showError(error.error.message);

					return throwError({ status: error.status, message: error.message, error: error.error });
				}),

				// Handle successful transactions
				map((event: HttpEvent<any>) => {
					if (event instanceof HttpResponse) {
						this.logger.debug('Http interceptor - response --->>>', event);
						// var modifiedEvent = event.clone({body: event.body.content.items.items })
						// this.logger.debug('Http interceptor - response modified --->>>', modifiedEvent);
					}

					this.dismissLoader();
					//   this.popupHelper.dismissLoading();

					return event;
				})
			);
		}
	}

	// Handle async process to getAuthToken
	async setHttpHeaders(request: HttpRequest<any>, next: HttpHandler) {
		let token = this.globalsService.configData.tokenKey;

		if (token) {
			request = request.clone({ headers: request.headers.set('x-access-token', token) });
		}

		if (!request.headers.has('Content-Type')) {
			request = request.clone({ headers: request.headers.set('Content-Type', 'application/json') });
		}

		this.logger.debug('Http Interceptor setHttpHeaders request', request);

		return next.handle(request).toPromise();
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
failedEndpoints = [];
	checkNetworkConnection(endPoint: string) {
		console.log(endPoint, 'ENDPOINT');
		console.log(window.navigator.onLine);
		let isOnline = window.navigator.onLine;
		if (!isOnline) {
			let endPointName = endPoint.substring(endPoint.lastIndexOf('/') + 1);
			this.storage.set(endPointName, endPoint);
			this.failedEndpoints.push(endPointName) 
		}
		this.onlineStatusService.status.subscribe((status: OnlineStatusType) => {
			// Retrieve Online status Type
			this.status = status;
			if (status === 1) {
				this.storage.length().then((res) => {
					console.log(res);
					if (res > 0) {
						// this.storage.get
						this.failedEndpoints.forEach(endpoint => {
							 console.log(endpoint)
						});

						this.storage.clear()
					}
				});
			}
		});
	}
}
