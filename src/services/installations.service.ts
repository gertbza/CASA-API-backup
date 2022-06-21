import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';

export interface installationProductObj {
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
		mobileNumber: string;
		address: string;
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
			quantityPerCase?: number;
			companyId?: number;
			qtyOrdered?: number;
			serialNumbers?: string[];
			formattedSerialNumbers?: {
				code: string;
				matched: boolean;
			}[];
		}
	];

	numberOfItemsForTotalOrder?: number;
}

@Injectable({
	providedIn: 'root',
})
export class InstallationsService {
	installationsList: installationProductObj[] = [];

	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	tempData = [
		{
			awaitingReceipt: {
				id: 1,
				awaitingReceiptNo: 'JC-2021-10-00373',
				vendorId: 1,
				userId: 8,
				warehouseId: 1,
				awaitingReceiptStatusId: 1,
				expectedDeliveryDate: '2022-02-20',
				vendorName: 'Company 1',
				status: {
					id: 7,
					status: 'New',
					html_colour: 'var(--ion-color-warning)',
				},
				expectedDeliveryDateFormatted: '20 February 2022',
				mobileNumber: '0845006677',
				address: '200 32nd Ave, Villieria, Pretoria, 0186',
			},
			product: [
				{
					id: 1,
					productCode: 'AR-2021-10-00372',
					productName: 'Product 1',
					description: 'Product 1 created for testing purposes',
					price: 400,
					weight: 1,
					height: 100,
					length: 150,
					width: 150,
					quantityPerCase: 12,
					companyId: 1,
					serialNumbers: [
						'http://en.m.wikipedia.org',
						'AJH244890023E0',
						'FJKD44495JF049F',
						'FITE9506339FK',
						'DT94KD0303FFKE3',
					],
					qtyOrdered: 7,
				},
			],
			numberOfItemsForTotalOrder: 8,
		},
		{
			awaitingReceipt: {
				id: 2,
				awaitingReceiptNo: 'JC-2021-10-00373',
				vendorId: 1,
				userId: 8,
				warehouseId: 1,
				awaitingReceiptStatusId: 2,
				expectedDeliveryDate: '2022-02-20',
				vendorName: 'Company 1',
				status: {
					id: 7,
					status: 'New',
					html_colour: 'var(--ion-color-warning)',
				},
				expectedDeliveryDateFormatted: '20 February 2022',
			},
			product: [
				{
					id: 1,
					productCode: 'AR-2021-10-00372',
					productName: 'Product 1',
					description: 'Product 1 created for testing purposes',
					price: 400,
					weight: 1,
					height: 100,
					length: 150,
					width: 150,
					quantityPerCase: 12,
					companyId: 1,
					serialNumbers: [
						'http://en.m.wikipedia.org',
						'AJH244890023E0',
						'FJKD44495JF049F',
						'FITE9506339FK',
						'DT94KD0303FFKE3',
					],
					qtyOrdered: 7,
				},
			],
			numberOfItemsForTotalOrder: 8,
		},
	];

	async getInstallationsList() {
		try {
			// let httpCall = this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/awaiting-receipts');
			// let results = await lastValueFrom(httpCall);
			let data: installationProductObj[] = this.tempData.map((obj) => JSON.parse(JSON.stringify(obj)));

			// TODO remove this
			this.installationsList = [];
			for (const item of data) {
				this.installationsList.push(item);
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to get receiving list', 'danger');
			throw error;
		}
	}
}
