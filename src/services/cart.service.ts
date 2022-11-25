import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import { LoggerService } from './logger.service';

export interface cartType {
	id: number;
	collectAtEvent: false;
	paid: false;
	address: string;
	createdAt: string;
	updatedAt: string;
	userId: number;
	cartStatusId: number;
	products: {
		id: 3;
		name: string;
		description: string;
		price: number;
		delivery: false;
		collectAtEvent: false;
		stockCount: number;
		cart_products: {
			quantity: number;
		};
	}[];
	events: {
		id: number;
		eventName: string;
		availableSeats: string;
		cart_events: {
			quantity: number;
			price: number;
		};
	}[];
}

interface postProductToCartType {
	productId: number;
	quantity: number;
}

interface postEventToCartType {
	productId: number;
	quantity: number;
	price: number;
}

@Injectable({
	providedIn: 'root',
})
export class CartService {
	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	async getCart() {
		try {
			let url = this.globalsService.baseUrl + `/dyn/user-cart`;
			let { result } = await lastValueFrom(this.httpClient.get<{ result: cartType }>(url));

			return result;
		} catch (error) {
			this.logger.error('cart service - getCart - error', error);
			this.popupHelper.showToast('Failed to get event details', 'danger');
			throw error;
		}
	}

	async postProductToCart(data: postProductToCartType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/add-product-to-cart`;
			let { message } = await lastValueFrom(this.httpClient.post<{ message: string }>(url, data));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('cart service - postProductToCart - error', error);

			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}

	async postEventToCart(data: postEventToCartType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/add-event-to-cart`;
			let { message } = await lastValueFrom(this.httpClient.post<{ message: string }>(url, data));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('cart service - postEventToCart - error', error);
			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}
}
