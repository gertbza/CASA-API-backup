import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { GlobalsService } from './globals.service';

export interface paymentPassedDataType {
	cartId: number;
	AMOUNT?: string;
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
		private globalsService: GlobalsService
	) {}

	async paygateInitiate(cartId: number, amount: number) {
		try {
			const url = this.globalsService.baseUrl + `/dyn/checkout-cart-paygate-init`;
			const body = { cartId, amount };
			const { result } = await lastValueFrom(
				this.httpClient.post<{ result: { PAY_REQUEST_ID: string; CHECKSUM: string } }>(url, body)
			);
			return result;
		} catch (error) {
			this.logger.error('payment.service - paygateInitiate - error', error);
			let errorMessage = error?.error?.message || 'Failed to initiate payment';
			this.popupHelper.showToast(errorMessage, 'danger');
			throw error;
		}
	}
}
