import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { imageObj } from '@components/image-display/image-display.component';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import { FileService } from './file.service';

export interface shopListType {
	id: number;
	name: string;
	description: string;
	itemDescriptionLimitedLength: string;
	itemAlternativeImages: string[];
	itemImageLink: string;
	price: number;
	itemAlternativeImagesObj?: imageObj[];
	categoryId: number;
}

export interface productType {
	id: number | null;
	productCategoryId: number;
	name: string;
	description: string;
	price: number;
	stockCount: number;
	delivery: boolean;
	collectAtEvent: boolean;
}

export interface stockType {
	id: number;
	name: string;
	description: string;
	price: number;
	stockCount: number;
	deliveryOption: string;
	createdAt: Date;
	updatedAt: Date;
	product_category: {
		id: number;
		name: string;
		createdAt: Date;
		updatedAt: Date;
	};
	itemAlternativeImages: string[];
	itemImageLink: string;
	itemDescriptionLimitedLength: string;
	itemAlternativeImagesObj?: imageObj[];
}

export interface categoriesType {
	id: number;
	name: string;
}

@Injectable({
	providedIn: 'root',
})
export class StoreService {
	shopList: Array<stockType> = [];
	name: string = '';
	stockList: stockType[];

	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService,
		private fileServices: FileService
	) {}

	//Post request: save new item
	async postItem(product) {
		let url = this.globalsService.baseUrl + `/dyn/product`;

		try {
			let { result } = await lastValueFrom(this.httpClient.post<{ result: productType }>(url, product));
			if (result) {
				this.popupHelper.showToast('Item Successfully Added ', 'success');
				return result;
			} else {
				this.popupHelper.showToast('failed to Add Item', 'danger');
				return false;
			}
		} catch (error) {
			this.logger.error('event service - PostItem - error', error);
			this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
			throw error;
		}
	}

	//get stock list (products stored in DB)
	async getStockList(page: number = 0, rows: number = 20) {
		let url = this.globalsService.baseUrl + `/dyn/product?page=${page}&rows=${rows}`;

		try {
			let info = await lastValueFrom(this.httpClient.get<{ results: stockType[] }>(url));
			this.logger.log('GET stockList', info);

			return info;
		} catch (error) {
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Interal Error, failed to get stock list', 'danger');
			throw error;
		}
	}

	async getStoreListWithSearch(
		searchString: string = '',
		selectedCategory: number = 0,
		page: number = 0,
		rows: number = 4
	) {

		//validate that all the required fields are passed, else return
		if (searchString == null || selectedCategory == null || page == null || rows == null) {
			this.logger.error('getStoreListWithSearch - missing required fields');
			if (page != null && page < 1) {
				this.popupHelper.showToast('No products available', 'warning');
			}
			return;
		}
		else{
			try {
				let url = this.globalsService.baseUrl + `/dyn/product?page=${page}&rows=${rows}&search=${searchString}`;
				//if we selected a category
				if (selectedCategory != 0) {
					url += `&categoryId=${selectedCategory}`;
				}
				this.logger.log('The request url', url);
				let { result } = await lastValueFrom(this.httpClient.get<{ result: stockType[] }>(url));
				// this.logger.log('length error', result.length);
				if (result?.length == 0) {
					this.logger.log('empty list', result.length);
					// clear shopping list if search return nothing
					// if (searchString) {
					// 	this.shopList = [];
					// }
	
					if (page > 0) {
						this.popupHelper.showToast('All products loaded', 'success');
					} else {
						this.popupHelper.showToast('No products available', 'warning');
					}
				} else {
					if (page == 0 || (searchString != '' && page == 0)) {
						this.shopList = [];
					}
	
					for (let item of result) {
						if (item.description != null) {
							item.itemDescriptionLimitedLength =
								item.description.length > 75 ? item.description.slice(0, 75) + '...' : item.description;
						}
						item.itemImageLink =
							this.globalsService.azureDirectImageURL + `/product/product-${item.id}/main.jpeg`;
						item.itemAlternativeImages = [];
						item.itemAlternativeImagesObj = [];
						this.shopList.push(item);
					}
				}
				return result;
			} catch (error) {
				this.popupHelper.showToast(
					'Failed to get stock list, please make sure your internet connection is on',
					'danger'
				);
				throw error;
			}

		}

	}

	async getCategories() {
		try {
			let list: Array<categoriesType> = [];
			list.push({
				id: 0,
				name: 'all',
			});
			let { result } = await lastValueFrom(
				this.httpClient.get<{ result: categoriesType[] }>(
					this.globalsService.baseUrl + `/dyn/product-categories`
				)
			);
			for (const category of result) {
				list.push(category);
			}
			this.logger.log('the product categories', list);
			return list;
		} catch (error) {
			this.popupHelper.showToast('Failed to get stock list', 'danger');
			throw error;
		}
	}

	async deleteCategories(category: categoriesType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/product-categories?id=${category.id}`;
			let { result } = await lastValueFrom(this.httpClient.delete<any>(url));
			this.popupHelper.showToast(`Removed ${category?.name} from categories`, 'success');
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to delete category. please try again.', 'danger');
			throw error;
		}
	}

	async addCategories(category: categoriesType) {
		try {
			this.logger.log('the category', category);
			let url = this.globalsService.baseUrl + `/dyn/product-categories`;
			let { result } = await lastValueFrom(this.httpClient.post<{ result: categoriesType }>(url, category));
			this.popupHelper.showToast(`Added ${category?.name} to categories`, 'success');
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to upload ' + category.name, 'danger');
			throw error;
		}
	}

	async deleteProduct(productId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/product?productId=${productId}`;
			let { result } = await lastValueFrom(this.httpClient.delete<any>(url));
			this.popupHelper.showToast(`Removed product from stock`, 'success');
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to delete product. please try again.', 'danger');
			throw error;
		}
	}

	async getProduct(productId: number) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/product?productId=${productId}`;
			let { result } = await lastValueFrom(this.httpClient.get<{ result: productType }>(url));
			this.logger.log('the product', result);
			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to get product. please try again.', 'danger');
			throw error;
		}
	}
}
