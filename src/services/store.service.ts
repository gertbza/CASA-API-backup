import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { imageObj } from '@components/image-display/image-display.component';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import { analyzeAndValidateNgModules } from '@angular/compiler';
import { async } from '@firebase/util';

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
			let url = this.globalsService.baseUrl + `/dyn/product?page=${page}&rows=${rows}&search=${searchString}`
			await lastValueFrom(this.httpClient.get<{result: stockType[]}>(url)).then(
				(result)=>{
					if(result.result.length == 0){
						this.popupHelper.showToast('The are no more products available', 'danger')
					}
					else{
						
						let data:shopListType[] = [];
						for(let item of result.result){
							data.push({
								id: item.id,
								itemName: item.name,
								itemDescription: item.description,
								itemDescriptionLimitedLength: '',
								itemAlternativeImages: [
									'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
									'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
									'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
								],
								itemImageLink: 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
								price: item.price,
								categoryId: item.product_category.id
							})
						}
						// sorts Array alphabetically by itemName
						data.sort((a, b) => a.itemName.localeCompare(b.itemName));
						//make shopList empty before assigning
						this.shopList = [];
						for (let item of data) {
							item.itemDescriptionLimitedLength =	item.itemDescription.length > 75 ? item.itemDescription.slice(0, 75) + '...' : item.itemDescription;
							item.itemAlternativeImagesObj = [];
							for (const image of item.itemAlternativeImages) {
								item.itemAlternativeImagesObj.push(new imageObj(image));
							}
							this.shopList.push(item);
						}
						this.logger.log('store service - shopList', this.shopList);
					}
				},
				(error)=>{
					this.logger.error('error: ' + error.message)
					throw error
				}
				);
		} catch (error) {
			this.popupHelper.showToast('Failed to get stock list, please make sure your internet connection is on', 'danger');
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
