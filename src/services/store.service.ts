import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { imageObj } from '@components/image-display/image-display.component';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';

export interface shopListType {
	id: number;
	itemName: string;
	itemDescription: string;
	itemDescriptionLimitedLength: string;
	itemAlternativeImages: string[];
	itemImageLink: string;
	price: number;
	itemAlternativeImagesObj?: imageObj[];
	categoryId: number;
}

export interface productType{
	id: number | null,
    productCategoryId: number,
    name: string,
    description: string,
    price: number,
    stockCount: number,
    delivery: boolean,
    collectAtEvent: boolean
}

export interface stockType{
	id: number,
        name: string,
        description: string,
        price: number,
        stockCount: number,
        deliveryOption: string,
        createdAt: Date,
        updatedAt: Date,
        productCategoryId: number,
        product_category: {
            id: number,
            name: string,
            createdAt: Date,
            updatedAt: Date
        }
	
}

export interface cartItemsType extends shopListType {
	quantity: number;
}

export interface categoriesType {
	id: number;
	name: string;
}

@Injectable({
	providedIn: 'root',
})
export class StoreService {
	shopList: Array<shopListType> = [];

	stockList: stockType[];

	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	//Post request: save new item
	async postItem(product){
		let url = this.globalsService.baseUrl + `/dyn/product`;

		let deliver: boolean = false;
		let collect: boolean = false;
		try {
			
			if(product.itemDeliveryOption === 'delivery'){
				deliver = true
			}
			else if(product.itemDeliveryOption === 'collect'){
				collect = true
			}
			let itemData: productType = {
				id: product.id,
				productCategoryId: product.itemCategory,
				description: product.itemDescription,
				name: product.itemName,
				price: product.price,
				stockCount: 100,
				delivery: deliver,
				collectAtEvent: collect
			}
			
			this.logger.log('itemData', itemData);
			let info = this.httpClient.post<{info: productType}>(url, itemData).subscribe();
				if (info) {
					this.popupHelper.showToast('Item Successfully Added ', 'success');
					return true;
				} else {
					this.popupHelper.showToast('failed to Add Item', 'danger');
					return false;
				}
			}
			catch (error) {
				this.logger.error('event service - PostItem - error', error);
				this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
				throw error;
			}

	}

	//get stock list (products stored in DB)
	async getStockList(page: number = 0, rows: number = 20){
		let url = this.globalsService.baseUrl + `/dyn/product?page=${page}&rows=${rows}`;

		try{
			let info = await lastValueFrom(this.httpClient.get<{results:stockType[]}>(url));
			this.logger.log('GET stockList', info);

			return info;
		}
		catch(error){
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Interal Error, failed to get stock list', 'danger');
			throw error;
		}
	}

	async getStoreListWithSearch(
		addNewDataToList: boolean,
		searchString: string = '',
		page: number = 0,
		rows: number = 20
	) {
		try {
			// let results = await lastValueFrom(
			// 	this.httpClient.get<{results:shopListType[]}>(
			// 		this.globalsService.stockApiUrl + `/products?page=${page}&rows=${rows}&search=${searchString}`
			// 	)
			// );

			// let data:shopListType[] = results.results;
			let data: shopListType[] = [
				{
					id: 0,
					itemName: 'Shirt XL',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					price: 120,
					categoryId: 1,
				},
				{
					id: 1,
					itemName: 'Shorts XL',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					price: 120.01,
					categoryId: 1,
				},
				{
					id: 2,
					itemName: 'Head band',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					price: 120,
					categoryId: 2,
				},
				{
					id: 3,
					itemName: 'Cap',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					price: 120.01,
					categoryId: 2,
				},
				{
					id: 4,
					itemName: 'Socks',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					price: 120,
					categoryId: 3,
				},
				{
					id: 5,
					itemName: 'Banner',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					price: 120.01,
					categoryId: 3,
				},
				{
					id: 6,
					itemName: 'Blanket',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					price: 120,
					categoryId: 4,
				},
				{
					id: 7,
					itemName: 'Glasses',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					price: 120.01,
					categoryId: 4,
				},
			];

			// sorts Array alphabetically by itemName
			data.sort((a, b) => a.itemName.localeCompare(b.itemName));

			for (let item of data) {
				item.itemDescriptionLimitedLength =
					item.itemDescription.length > 75 ? item.itemDescription.slice(0, 75) + '...' : item.itemDescription;
				item.itemAlternativeImagesObj = [];
				for (const image of item.itemAlternativeImages) {
					item.itemAlternativeImagesObj.push(new imageObj(image));
				}

				this.shopList.push(item);
			}

			this.logger.log('store service - shopList', this.shopList);
		} catch (error) {
			this.popupHelper.showToast('Failed to get stock list', 'danger');
			throw error;
		}
	}

	async getCategories() {
		try {
			// let results = await lastValueFrom(
			// 	this.httpClient.get<{results:shopListType[]}>(
			// 		this.globalsService.stockApiUrl + `/products?page=${page}&rows=${rows}&search=${searchString}`
			// 	)
			// );

			let results: categoriesType[] = [
				{
					id: 0,
					name: 'None',
				},
				{
					id: 1,
					name: 'clothing',
				},
				{
					id: 2,
					name: 'Banners',
				},
				{
					id: 3,
					name: 'Adverts',
				},
				{
					id: 4,
					name: 'Accessories',
				},
				{
					id: 5,
					name: 'Bags',
				},
			];
			return results;
		} catch (error) {
			this.popupHelper.showToast('Failed to get stock list', 'danger');
			throw error;
		}
	}
}
