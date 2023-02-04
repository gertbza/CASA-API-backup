import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartPopoverComponent } from '@components/cart-popover/cart-popover.component';
import { imageObj } from '@components/image-display/image-display.component';
import { PopoverController } from '@ionic/angular';
import { CartService } from '@services/cart.service';
import { FileService } from '@services/file.service';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { shopListType } from '@services/store.service';
import Viewer from 'viewerjs';

@Component({
	selector: 'app-view-item',
	templateUrl: './view-item.component.html',
	styleUrls: ['./view-item.component.scss'],
})
export class ViewItemComponent implements OnInit {
	passedProductData: shopListType = null;
	dataReady: boolean = false;
	mainImage: string = '';
	otherImages: imageObj[] = [];
	largestPictureIndex: number = 0;
	constructor(
		private location: Location,
		private fileService: FileService,
		private logger: LoggerService,
		private globalsService: GlobalsService,
		private cartService: CartService,
		private router: Router,
		private popoverController: PopoverController
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.passedProductData = <any>this.location.getState();

		// if no id then go back to the store page
		if (!this.passedProductData?.id) {
			return this.router.navigate(['/app/tabs/store']);
		}
		await this.getImages();
		this.dataReady = true;
	}

	async addToCart(productId: number) {
		await this.cartService.postProductToCart({ productId, quantity: 1, newItem: true });
		this.showCart();
	}

	//Popover Cart
	async showCart() {
		let popover = await this.popoverController.create({
			component: CartPopoverComponent,
			componentProps: {},
			showBackdrop: false,
			cssClass: 'popover-width-large',
			backdropDismiss: false,
			translucent: true,
		});

		popover.present();
		await popover.onDidDismiss().then((data) => {});
	}

	enlargeMainImage() {
		// open the image viewer
		const viewer = new Viewer(document.getElementById(`mainImage`), {
			hidden: function () {
				viewer.destroy();
			},
		});
		viewer.show();
	}

	async getImages() {
		//Set the images
		let fileList = await this.fileService.getFileList('product', this.passedProductData.id);
		this.logger.log('is main in list?....', this.mainImage, fileList.includes('main.jpeg'));
		if (fileList.includes('main.jpeg')) {
			this.mainImage = this.passedProductData.itemImageLink;
			this.logger.log('is main in list?....', this.mainImage, fileList.includes('main.jpeg'));
		}

		for (const item of fileList) {
			this.logger.log('......', item, item.includes('other'));
			if (item.includes('other')) {
				this.logger.log('got existing image', item);
				this.otherImages.push(
					new imageObj(
						this.globalsService.azureDirectImageURL +
							`/product/product-${this.passedProductData.id}/${item}`,
						item,
						true
					)
				);
			}

			// get highest index
			let tempName = item.split('-');
			let tempIndex = Number(tempName[tempName.length - 1].split('.')[0]);
			if (!isNaN(tempIndex)) {
				tempIndex = Number(tempIndex);
				if (tempIndex > this.largestPictureIndex) this.largestPictureIndex = tempIndex;
			}
		}
	}
}
