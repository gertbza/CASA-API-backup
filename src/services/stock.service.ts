import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';

interface objectResults {
	results: Array<StockObject>;
}

interface StockObject {
	id: number;
	productcode: string;
	productname: string;
	totalStock: number;
	totalBookedQty: number;
	allCategories: string;
	allBrands: string;

	v3_company_detail: {
		companyname: string;
	};
	v3_productimage: {
		imagepath: string;
		thumbpath: string;
		filesize: number;
	};
	v3_product_batch: {
		batchnumber: string;
		expirydate: string;
	};
	v3_client_categories: [
		{
			categoryname: string;
		}
	];
	v3_client_brands: [
		{
			brandname: string;
		}
	];
	v3_productstocks: [
		{
			stockqty: number;
			bookedqty: number;
			rownumber: number;
			baynumber: number;
			v3_warehouse: {
				warehousename: string;
			};
		}
	];
}

@Injectable({
	providedIn: 'root',
})
export class StockService {
	stockList: Array<StockObject> = [];

	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	async getStockListWithSearch(
		addNewDataToList: boolean,
		searchString: string = '',
		page: number = 0,
		rows: number = 20
	) {
		try {
			let results = await lastValueFrom(
				this.httpClient.get<objectResults>(
					this.globalsService.stockApiUrl + `/products?page=${page}&rows=${rows}&search=${searchString}`
				)
			);
			let data: Array<StockObject> = results.results;
			if (!addNewDataToList) this.stockList = [];

			for (const item of data) {
				let sumOfStockQty = 0;
				let sumOfBookedQty = 0;
				let sumOfBrands = '';
				let sumOfCategories = '';

				if (!item.v3_product_batch.batchnumber) item.v3_product_batch.batchnumber = 'None';
				if (!item.v3_product_batch.expirydate) item.v3_product_batch.expirydate = 'NA';

				for (const brands of item.v3_client_brands) {
					if (brands.brandname) sumOfBrands += brands.brandname + ', ';
				}

				for (const categories of item.v3_client_categories) {
					if (categories.categoryname) sumOfCategories += categories.categoryname + ', ';
				}

				for (const productStock of item.v3_productstocks) {
					if (productStock.stockqty) sumOfStockQty += productStock.stockqty;
					if (productStock.bookedqty) sumOfBookedQty += productStock.bookedqty;
				}
				item.totalStock = sumOfStockQty;
				item.totalBookedQty = sumOfBookedQty;
				item.allBrands = sumOfBrands.slice(0, -2);
				item.allCategories = sumOfCategories.slice(0, -2);
				this.stockList.push(item);
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to get stock list', 'danger');
			throw error;
		}
	}
}
