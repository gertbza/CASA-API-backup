import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { lastValueFrom } from 'rxjs';
import * as XLSX from 'xlsx';
import { GlobalsService } from './globals.service';
import { LoggerService } from './logger.service';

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
	products: [
		{
			id: number;
			name: string;
			description: string;
			price: number;
			delivery: boolean;
			collectAtEvent: boolean;
			// orderedQuantity: number;
			cart_products: {
				quantity: number;
			};
		}
	];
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
	paid?: boolean;
	complete?: boolean;
	export?: boolean;
	searchText: string;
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
		private popupHelper: PopupHelper
	) {}

	async convertOrdersToExcel(orders: IOrder[]) {
		let excelFile: any[] = [];
		for (const item of orders) {
			for (const product of item.products) {
				excelFile.push({
					Name: item.user.fname + ' ' + item.user.lname,
					Email: item.user.email,
					'Mobile No': item.user.mobileNo,
					Address: item.address,
					'Product Name': product.name,
					Quantity: product.cart_products?.quantity,
					'Date Placed': formatDate(item.cartCheckOut, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200'),
					Paid: formatDate(item.paid, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200'),
					Completed: formatDate(item.packed, 'yyyy-MM-dd HH:mm:ss', 'en-SA', '+0200'),
				});
			}
		}
		this.logger.log(excelFile, orders);
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `Orders-${this.getDate()}`);
		XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
		XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });
		XLSX.writeFile(workbook, `Orders-${this.getDate()}.xlsx`);
	}

	getDate() {
		let date = new Date();
		let dateString = date.getFullYear().toString();
		if (date.getMonth() + 1 < 10) {
			dateString += `0${(date.getMonth() + 1).toString()}`;
		} else {
			dateString += `0${date.getMonth() + 1}`;
		}
		if (date.getDate() < 10) {
			dateString += `0${date.getDate()}`;
		} else {
			dateString += `${date.getDate()}`;
		}
		this.logger.log(dateString, 'uhm');
		return dateString;
	}

	async getOrders(options: getOrdersAPI) {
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

		if (options?.export) {
			params.append('exportData', options.export.toString());
		}

		// add params
		if (params.toString()) {
			url += '&' + params.toString();
		}

		try {
			let { result } = await lastValueFrom(this.httpClient.get<{ result: IOrder[] }>(url));

			return result;
		} catch (error) {
			this.logger.log('error', error);
		}
	}

	async getExportData(type: string = 'all', page: number = 0, rows: number = 10, paid: boolean = true) {
		try {
			let url = '';
			if (type == 'completed') {
				url = this.globalsService.baseUrl + `/dyn/orders?packed=true&page=${page}&rows=${rows}`;
			} else if (type == 'paid') {
				url =
					this.globalsService.baseUrl + `/dyn/orders?exportData=true&page=${page}&rows=${rows}&paid=${paid}`;
			} else {
				url = this.globalsService.baseUrl + `/dyn/orders?exportData=true&page=${page}&rows=${rows}`;
			}
			let { result } = await lastValueFrom(this.httpClient.get<{ result: IOrder[] }>(url));
			for (let order of result) {
				order.createdAt = formatDate(order.createdAt, 'd MMMM y', 'en-US', '+0200');
				order.updatedAt = formatDate(order.updatedAt, 'd MMMM y', 'en-US', '+0200');
			}
			//call the excel function
			this.convertOrdersToExcel(result);
			return result;
		} catch (error) {
			this.popupHelper.showToast('Error getting orders to export', 'danger');
			this.logger.log('error', error);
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
