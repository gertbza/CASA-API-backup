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
	eventId: number[];
}

export interface stockType {
	id: number;
	name: string;
	description: string;
	price: string;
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
	bookedQty: string;
	product_events: {
		eventId: number;
		productId: number;
		event: {
			id: number;
			eventName: string;
		};
	}[];
}

export interface categoriesType {
	id: number;
	name: string;
}

export interface productEventListType {
	id: number;
	eventName: string;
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
	async postItem(productData: productType) {
		let url = this.globalsService.baseUrl + `/dyn/product`;

		try {
			let { product } = await lastValueFrom(this.httpClient.post<{ product: productType }>(url, productData));

			this.popupHelper.showToast('Item Successfully Added ', 'success');
			return product;
		} catch (error) {
			this.logger.error('event service - PostItem - error', error);
			this.popupHelper.showToast('Internal Error, failed to Save Information', 'danger');
			throw error;
		}
	}

	async getStoreListWithSearch(
		searchString: string = '',
		selectedCategory: number = 0,
		page: number = 0,
		rows: number = 20
	) {
		//validate that all the required fields are passed, else return
		if (searchString == null || selectedCategory == null || page == null || rows == null) {
			this.logger.error('getStoreListWithSearch - missing required fields');
			if (page != null && page < 1) {
				this.popupHelper.showToast('No products available', 'warning');
			}
			return;
		} else {
			try {
				let url = this.globalsService.baseUrl + `/dyn/product?page=${page}&rows=${rows}&search=${searchString}`;
				//if we selected a category
				if (selectedCategory != 0) {
					url += `&categoryId=${selectedCategory}`;
				}
				this.logger.log('The request url', url);
				let { result } = await lastValueFrom(this.httpClient.get<{ result: stockType[] }>(url));
				if (result?.length == 0) {
					this.logger.log('empty list', result.length);

					if (page > 0) {
						this.popupHelper.showToast('All products loaded', 'success');
					} else {
						this.shopList = [];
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
				this.popupHelper.showToast('Failed to get products list.', 'danger');
				throw error;
			}
		}
	}

	async getCategories(addAll: boolean = true) {
		try {
			let { result } = await lastValueFrom(
				this.httpClient.get<{ result: categoriesType[] }>(
					this.globalsService.baseUrl + `/dyn/product-categories`
				)
			);
			if (addAll) {
				result.unshift({
					id: 0,
					name: 'all',
				});
			}

			return result;
		} catch (error) {
			this.popupHelper.showToast('Failed to get categories', 'danger');
			throw error;
		}
	}

	async deleteCategories(category: categoriesType) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/product-categories?id=${category.id}`;
			let { result } = await lastValueFrom(this.httpClient.delete<{ result: categoriesType }>(url));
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
			let url = this.globalsService.baseUrl + `/dyn/product?id=${productId}`;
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

	async getEventsForProduct() {
		try {
			let url = this.globalsService.baseUrl + `/dyn/events-list-products`;
			let { events } = await lastValueFrom(this.httpClient.get<{ events: productEventListType[] }>(url));
			return events;
		} catch (error) {
			this.popupHelper.showToast('Failed to get product. please try again.', 'danger');
			throw error;
		}
	}
}
