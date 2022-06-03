import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import MD5 from 'crypto-js/md5';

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

@Injectable({
	providedIn: 'root',
})
export class PaymentService {
	// TODO change the secret ket to the one you use in your paygate account
	secretKey = 'secret';

	constructor(private httpClient: HttpClient, private logger: NGXLogger, private popupHelper: PopupHelper) {}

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
					checksumString += value;
				}
			}
			// add the secret key to the checksum string
			checksumString += this.secretKey;

			if (MD5(checksumString).toString() === responseObj.CHECKSUM) {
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

	async getPaygatePaymentStatues(paymentInformation: paygateQueryType) {
		let TempForm = new FormData();
		for (const [key, value] of Object.entries(paymentInformation)) {
			TempForm.append(key, value);
		}

		try {
			let response = await lastValueFrom(
				this.httpClient.post('https://secure.paygate.co.za/payweb3/query.trans', TempForm, {
					responseType: 'text',
				})
			);
			let responseObj = {};
			if (response.includes('&')) {
				let tempArray = response.split('&');
				for (const item of tempArray) {
					if (item.includes('=')) {
						let temp = item.split(/=(.*)/s);
						responseObj[temp[0]] = temp[1];
					}
				}
			}

			return responseObj as paygateQueryResponseType;
		} catch (error) {
			this.logger.error('payment service - failed to setup transaction', error);
			this.popupHelper.showToast('Failed to process transaction', 'warning');
			throw error;
		}
	}

	async redirectPaygatePayment(paymentInformation: object) {
		let TempForm = new FormData();
		for (const [key, value] of Object.entries(paymentInformation)) {
			TempForm.append(key, value);
		}

		try {
			let response = await lastValueFrom(
				this.httpClient.post('https://secure.paygate.co.za/payweb3/process.trans', TempForm, {
					// headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
					responseType: 'text',
				})
			);

			return response;
		} catch (error) {}
	}
}
