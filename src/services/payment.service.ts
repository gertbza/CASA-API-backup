import { DecodeHtmlStringPipe } from 'app/pipes/decode-html-string.pipe';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import md5 from 'crypto-js/md5';
import { environment } from 'environments/environment';
import { GlobalsService } from './globals.service';

export interface paygateInitiateType {
	PAYGATE_ID: string;
	REFERENCE: string;
	AMOUNT: string;
	CURRENCY: string;
	RETURN_URL: string;
	TRANSACTION_DATE: string;
	LOCALE: string;
	COUNTRY: string;
	EMAIL: string;
	PAY_METHOD?: string;
	PAY_METHOD_DETAIL?: string;
	NOTIFY_URL?: string;
	USER1?: string;
	USER2?: string;
	USER3?: string;
	VAULT_ID?: string;
	VAULT?: string;
	CHECKSUM: string;
}

export interface paygateResponseType {
	PAYGATE_ID?: string;
	PAY_REQUEST_ID?: string;
	REFERENCE?: string;
	CHECKSUM?: string;
}

export interface paygateQueryType {
	PAYGATE_ID: string;
	PAY_REQUEST_ID: string;
	REFERENCE: string;
	CHECKSUM: string;
}

export interface paygateQueryResponseType {
	PAYGATE_ID: string;
	PAY_REQUEST_ID: string;
	REFERENCE: string;
	TRANSACTION_STATUS: string;
	RESULT_CODE: string;
	AUTH_CODE: string;
	CURRENCY: string;
	AMOUNT: string;
	RESULT_DESC: string;
	TRANSACTION_ID: string;
	RISK_INDICATOR: string;
	PAY_METHOD: string;
	PAY_METHOD_DETAIL: string;
	CHECKSUM: string;
}

export interface paymentPassedDataType {
	cartId: number;
	REFERENCE?: string;
	AMOUNT?: string;
	CURRENCY?: string;
	EMAIL?: string;
	resumePaymentProcess?: boolean;
}

@Injectable({
	providedIn: 'root',
})
export class PaymentService {
	// TODO change the secret ket to the one you use in your paygate account

	constructor(
		private httpClient: HttpClient,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private decodeHtmlStringPipe: DecodeHtmlStringPipe,
		private globalsService: GlobalsService
	) {}

	async initiatePaygatePayment(paymentInformation: paygateInitiateType) {
		let TempForm = new FormData();
		for (const [key, value] of Object.entries(paymentInformation)) {
			TempForm.append(key, value);
		}

		try {
			let response = await lastValueFrom(
				this.httpClient.post('https://secure.paygate.co.za/payweb3/initiate.trans', TempForm, {
					responseType: 'text',
				})
			);
			let responseObj: paygateResponseType = {};

			if (response.includes('ERROR=')) {
				throw new Error(response);
			}

			if (response.includes('&')) {
				let tempArray = response.split('&');
				for (const item of tempArray) {
					if (item.includes('=')) {
						let temp: string[] = item.split(/=(.*)/s);
						Object.assign(responseObj, { [temp[0]]: temp[1] });
					}
				}
			}

			// the check sum is calculated off the sum of all the values in the form
			let checksumString = '';
			for (const [key, value] of Object.entries(responseObj)) {
				if (key !== 'CHECKSUM') {
					// decode the reference to to calculate the checksum
					if (key === 'REFERENCE') {
						// i had to decode the reference twice to get the original string but they seem to calculate the checksum on the encoded xml string
						responseObj[key] = decodeURIComponent(value);
						checksumString += responseObj[key];
						// at this point the reference is still encoded but decoding further will throw an error when loading the payment portal
						// responseObj[key] = this.decodeHtmlStringPipe.transform(responseObj[key]);
					} else {
						checksumString += responseObj[key];
					}
				} else {
				}
			}

			// add the secret key to the checksum string
			checksumString += environment.paygateSecret.toString();

			if (md5(checksumString).toString() === responseObj.CHECKSUM) {
				return responseObj as paygateResponseType;
			} else {
				throw new Error('payment service - checksum verification failed');
			}
		} catch (error) {
			this.logger.error('payment service - failed to setup transaction', error);
			this.popupHelper.showToast('Failed to process transaction', 'warning');
			throw error;
		}
	}

	async postCartPaygateInit(id: number, payRequestId: string): Promise<void> {
		try {
			let url = this.globalsService.baseUrl + `/dyn/cart-paygate-init`;
			let result = await lastValueFrom(
				this.httpClient.post<{ message: string }>(url, { cartId: id, payRequestId: payRequestId })
			);

			// this.popupHelper.showToast(result.message, 'success');
		} catch (error) {
			this.logger.error('payment service - postCartPaygateInit - error', error);
			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}
	async postTotalAmountCheck(id: number, amount: string): Promise<void> {
		try {
			let url = this.globalsService.baseUrl + `/dyn/total-amount-check-cart`;
			let result = await lastValueFrom(
				this.httpClient.post<{ message: string }>(url, { cartId: id, amount: amount })
			);

			// this.popupHelper.showToast(result.message, 'success');
		} catch (error) {
			this.logger.error('payment service - postTotalAmountCheck - error', error);
			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}

	// async getPaygatePaymentStatues(paymentInformation: paygateQueryType) {
	// 	let TempForm = new FormData();
	// 	for (const [key, value] of Object.entries(paymentInformation)) {
	// 		TempForm.append(key, value);
	// 	}

	// 	try {
	// 		let response = await lastValueFrom(
	// 			this.httpClient.post('https://secure.paygate.co.za/payweb3/query.trans', TempForm, {
	// 				responseType: 'text',
	// 			})
	// 		);
	// 		let responseObj = {};
	// 		if (response.includes('&')) {
	// 			let tempArray = response.split('&');
	// 			for (const item of tempArray) {
	// 				if (item.includes('=')) {
	// 					let temp = item.split(/=(.*)/s);
	// 					responseObj[temp[0]] = temp[1];
	// 				}
	// 			}
	// 		}

	// 		return responseObj as paygateQueryResponseType;
	// 	} catch (error) {
	// 		this.logger.error('payment service - failed to setup transaction', error);
	// 		this.popupHelper.showToast('Failed to process transaction', 'warning');
	// 		throw error;
	// 	}
	// }

	// async redirectPaygatePayment(paymentInformation: object) {
	// 	let TempForm = new FormData();
	// 	for (const [key, value] of Object.entries(paymentInformation)) {
	// 		TempForm.append(key, value);
	// 	}

	// 	try {
	// 		let response = await lastValueFrom(
	// 			this.httpClient.post('https://secure.paygate.co.za/payweb3/process.trans', TempForm, {
	// 				responseType: 'text',
	// 			})
	// 		);

	// 		return response;
	// 	} catch (error) {}
	// }
}
