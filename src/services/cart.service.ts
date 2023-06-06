import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UntypedFormControl, Validators } from '@angular/forms';
import { PopupHelper } from '@utils/popup-helper';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import { LoggerService } from './logger.service';

export interface cartType {
	id: number;
	deliverAddress: string;
	cartCheckOut: string;
	cartStatusId: number;
	reference: string;
	payRequestId: string;
	totalAmountAtCheckout: string;
	products: {
		id: 3;
		name: string;
		description: string;
		price: number;
		delivery: boolean;
		collectAtEvent: boolean;
		stockCount: number;
		cart_products: {
			quantity: number;
			quantityFC: UntypedFormControl;
			createdAt: string;
			updatedAt: string;
			cartId: number;
			productId: number;
		};
		bookedQty: string;
	}[];
	events: {
		id: number;
		eventName: string;
		maxAttendees: number;
		cart_events: {
			plusOne: boolean;
			plusOneFC: UntypedFormControl;
		};
		bookedQty: number;
		currentUserPrice: string;
		costForPlusOne: string;
	}[];
}

interface postProductToCartType {
	productId: number;
	quantity: number;
	newItem?: boolean;
}

interface postAddPlusOneType {
	cartId: number;
	eventId: number;
	plusOne: boolean;
}

interface postEventToCartType {
	productId: number;
	// quantity: number;
	// price: number;
	newItem?: boolean;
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

	async getCart(cartId: number = null) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/user-cart`;

			if (cartId) {
				url += `?cartId=${cartId}`;
			}
			let { result } = await lastValueFrom(this.httpClient.get<{ result: cartType }>(url));

			if (result?.products) {
				for (const iterator of result?.products) {
					iterator.cart_products.quantityFC = new UntypedFormControl(iterator.cart_products.quantity, [
						Validators.min(1),
						Validators.max(
							iterator.stockCount - Number(iterator.bookedQty) + iterator.cart_products.quantity
						),
						Validators.required,
					]);
				}
			}

			if (result?.events) {
				for (const iterator of result?.events) {
					iterator.cart_events.plusOneFC = new UntypedFormControl(iterator.cart_events.plusOne, [
						Validators.required,
					]);
				}
			}

			return result;
		} catch (error) {
			this.logger.error('cart service - getCart - error', error);
			this.popupHelper.showToast('Failed to get cart', 'danger');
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

	async postAddPlusOne(data: postAddPlusOneType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/add-plus-one`;
			let { message } = await lastValueFrom(this.httpClient.post<{ message: string }>(url, data));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('cart service - postProductToCart - error', error);

			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}

	async postCancelCart(cartId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/cancel-cart`;
			let { message } = await lastValueFrom(this.httpClient.post<{ message: string }>(url, { cartId }));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('cart service - postCancelCart - error', error);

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

	async deleteItemFromCart(data: { eventId?: number; productId?: number }) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/remove-item-from-cart`;

			if (data.eventId) {
				url += `?eventId=${data.eventId}`;
			}
			if (data.productId) {
				url += `?productId=${data.productId}`;
			}

			let { message } = await lastValueFrom(this.httpClient.delete<{ message: string }>(url));

			this.popupHelper.showToast(message, 'success');
		} catch (error) {
			this.logger.error('cart service - postEventToCart - error', error);
			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}

	async postCartCheckOut(id: number, deliverAddress: string): Promise<string> {
		try {
			let url = this.globalsService.baseUrl + `/dyn/checkout-cart`;
			let result = await lastValueFrom(
				this.httpClient.post<{ message: string; cartReference: string }>(url, {
					cartId: id,
					deliverAddress: deliverAddress,
				})
			);

			return result.cartReference;
		} catch (error) {
			this.logger.error('cart service - postCartCheckOut - error', error);
			this.popupHelper.showToast(error?.error?.message, 'danger');
			throw error;
		}
	}
}
