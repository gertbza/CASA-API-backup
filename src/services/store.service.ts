import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { imageObj } from '@components/image-display/image-display.component';
import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';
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

	constructor(
		private logger: NGXLogger,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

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
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
					price: 120.01,
					categoryId: 1,
				},
				{
					id: 2,
					itemName: 'Shirt XL',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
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
					itemName: 'Shorts XL',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
					price: 120.01,
					categoryId: 2,
				},
				{
					id: 4,
					itemName: 'Shirt XL',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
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
					itemName: 'Shorts XL',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
					price: 120.01,
					categoryId: 3,
				},
				{
					id: 6,
					itemName: 'Shirt XL',
					itemDescription: 'This is a t-shirt with a print on it.',
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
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
					itemName: 'Shorts XL',
					itemDescription:
						'This is a pair of shorts with a print on it. This is a test description of the item to dest the 75 character limit',
					itemAlternativeImages: [
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
						'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif',
					],
					itemDescriptionLimitedLength: '',
					itemImageLink:
						'https://file-examples.com/storage/fef8fbdce362705a7927afd/2017/10/file_example_PNG_500kB.png',
					price: 120.01,
					categoryId: 4,
				},
			];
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
