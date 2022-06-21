import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';

interface receivingObjResults {
	awaitingReceipts: receivingObj[];
}

export interface receivingObj {
	awaitingReceipt: {
		id: number;
		awaitingReceiptNo: string;
		vendorId: number;
		userId: number;
		warehouseId: number;
		awaitingReceiptStatusId: number;
		expectedDeliveryDate: string;
		vendorName: string;
		expectedDeliveryDateFormatted: string;
		status: {
			id: number;
			status: string;
			html_colour: string;
		};
	};
	product: [
		{
			id: 1;
			productCode: string;
			productName: string;
			description: string;
			price: number;
			weight: number;
			height: number;
			length: number;
			width: number;
			quantityPerCase: number;
			companyId: number;
			qtyOrdered: number;
			serialNumbers: string[];
			formattedSerialNumbers: {
				code: string;
				matched: boolean;
			}[];
		}
	];

	numberOfItemsForTotalOrder: number;
}

@Injectable({
	providedIn: 'root',
})
export class ReceivingService {
	receivingList: receivingObj[];

	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	async getReceivingList() {
		try {
			let httpCall = this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/awaiting-receipts');
			let results = await lastValueFrom(httpCall);

			// TODO remove this. it is temp data added until the backend is finished
			for (const item of results.awaitingReceipts) {
				item.awaitingReceipt.expectedDeliveryDate = '2022-02-20';
				item.product.serialNumbers = [
					'http://en.m.wikipedia.org',
					'AJH244890023E0',
					'FJKD44495JF049F',
					'FITE9506339FK',
					'DT94KD0303FFKE3',
				];
				item.product.qtyOrdered = 7;

				item.product = [item.product];
				item.awaitingReceipt.vendorName = 'Company 1';

				item.awaitingReceipt.status = {
					id: 7,
					status: 'New',
					html_colour: 'var(--ion-color-warning)',
				};
			}

			let data: receivingObj[] = results.awaitingReceipts;

			this.receivingList = [];
			for (const item of data) {
				item.awaitingReceipt.expectedDeliveryDateFormatted = formatDate(
					item?.awaitingReceipt?.expectedDeliveryDate,
					'd MMMM y',
					'en-SA',
					'+0200'
				);
				item.numberOfItemsForTotalOrder = 0;
				for (const product of item.product) {
					item.numberOfItemsForTotalOrder += 8; //TODO make this the number of products
				}
				this.receivingList.push(item);
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to get receiving list', 'danger');
			throw error;
		}
	}
}
