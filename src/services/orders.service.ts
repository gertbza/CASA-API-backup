import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { lastValueFrom } from 'rxjs';
import * as XLSX from 'xlsx';
import { GlobalsService } from './globals.service';
import { LoggerService } from './logger.service';
import { FileService } from './file.service';

export interface IOrder {
	id: number;
	cartCheckOut: string;
	paid: string;
	delivered: string;
	packed: string;
	address: string;
	createdAt: string;
	updatedAt: string;
	totalAmountAtCheckout: string;
	cart_products: [
		{
			quantity: number;
			product: {
				id: number;
				name: string;
				description: string;
				price: number;
				delivery: boolean;
				collectAtEvent: boolean;
			};
		}
	];

	cart_events: {
		plusOne: boolean;
		event: {
			id: number;
			eventName: string;
		};
	}[];

	user: {
		id: number;
		title: string;
		fname: string;
		lname: string;
		email: string;
		mobileNo: string;
	};
	cart_status: {
		id: number;
		status: string;
		html_colour: string;
	};
}

interface getOrdersAPI {
	packer?: boolean;
	paid?: boolean;
	complete?: boolean;
	export?: boolean;
	searchText?: string;
	page: number;
	rows?: number;
}

export type displayType = 'manager-paid' | 'manager-complete' | 'user';

@Injectable({
	providedIn: 'root',
})
export class OrdersService {
	constructor(
		private logger: LoggerService,
		private globalsService: GlobalsService,
		private httpClient: HttpClient,
		private popupHelper: PopupHelper,
		private fileService: FileService
	) {}

	async convertOrdersToExcel(orders: IOrder[]) {
		let excelFile: any[] = [];
		for (const item of orders) {
			for (const product of item.cart_products) {
				excelFile.push({
					Name: item.user.fname + ' ' + item.user.lname,
					Email: item.user.email,
					'Mobile No': item.user.mobileNo,
					Address: item.address,
					'Product Name': product.product.name,
					Quantity: product?.quantity,
					'Date Placed': item.cartCheckOut
						? formatDate(item.cartCheckOut, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200')
						: '',
					Paid: item.paid ? formatDate(item.paid, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200') : '',
					Completed: item.packed ? formatDate(item.packed, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200') : '',
				});
			}
		}
		this.logger.log(excelFile, orders);
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `Orders-${this.getDate()}`);

		// Write workbook to File
		const base64String = XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' });
		const base64 = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64String}`;

		// Save File
		this.fileService.downloadFile(base64, `Orders-${this.getDate()}.xlsx`);
	}

	getDate() {
		return formatDate(new Date(), 'yyyyMMdd', 'en-SA', '+0200');
	}

	async getOrders(options: getOrdersAPI) {
		try {
			// default options
			options = {
				rows: 25,
				...options,
			};

			let url = this.globalsService.baseUrl + `/dyn/orders?page=${options.page}&rows=${options.rows}`;

			const params = new URLSearchParams();
			if (options?.searchText) {
				params.append('search', options.searchText.toString());
			}

			if (options?.paid) {
				params.append('paid', options.paid.toString());
			}
			if (options?.complete) {
				params.append('packed', options.complete.toString());
			}
			if (options?.packer) {
				params.append('packer', options.packer.toString());
			}
			if (options?.export) {
				params.append('exportData', options.export.toString());
			}

			// add params
			if (params.toString()) {
				url += '&' + params.toString();
			}

			let { result } = await lastValueFrom(this.httpClient.get<{ result: IOrder[] }>(url));

			return result;
		} catch (error) {
			this.logger.error('event service - getOrders - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('Error getting orders list.', 'danger');
			}
		}
	}

	async completePacking(cartId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/cart-packed?cartId=${cartId}`;
			let result = await lastValueFrom(this.httpClient.post<any>(url, null));

			this.popupHelper.showToast(result.message, 'success');

			return result;
		} catch (error) {
			this.logger.error('event service - disableEvent - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger');
			} else {
				this.popupHelper.showToast('Internal Error, failed to disable event', 'danger');
			}

			throw error;
		}
	}
}
