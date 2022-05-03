import { ViewItemComponent } from './view-item/view-item.component';
import { CategoriesComponent } from './categories/categories.component';
import { CartPopoverComponent } from '@components/cart-popover/cart-popover.component';
import { HttpErrorInterceptor } from './../../../services/http-error.interceptor';
import { Component, OnInit } from '@angular/core';
import { NGXLogger } from 'ngx-logger';
import { PopupHelper } from '@utils/popup-helper';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { cartItemsType, shopListType, StoreService } from '@services/store.service';
import Viewer from 'viewerjs';

@Component({
	selector: 'app-store',
	templateUrl: './store.page.html',
	styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {
	public searchText: any = '';
	private currentPage = 0;

	// cart
	public cart: cartItemsType[] = [];
	public popover: any;

	buttonArray: Array<buttonRowObj> = [];

	constructor(
		private router: Router,
		public logger: NGXLogger,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		public storeService: StoreService,
		private httpErrorInterceptor: HttpErrorInterceptor
	) {}

	ngOnInit() {}

	ionViewWillEnter() {
		this.resetVariables();

		// check if the user has edit rights
		if (false) {
			this.buttonArray = [
				{
					id: 'Delete',
					icon: 'trash-outline',
					name: 'Delete',
					authIndex: '',
					excludedStatues: [],
				},
				{
					id: 'Edit',
					icon: 'pencil-outline',
					name: 'Edit',
					authIndex: '',
					excludedStatues: [],
				},
				{
					id: 'Copy',
					icon: 'copy-outline',
					name: 'Copy',
					authIndex: '',
					excludedStatues: [],
				},
			];
		} else {
			this.buttonArray = [
				{
					id: 'addShoppingCart',
					icon: 'cart-outline',
					name: 'Add to Shopping Cart',
					authIndex: ['9a3', '9a6'],
					excludedStatues: [1],
				},
			];
		}

		// get stock list
		this.getStockList();
	}

	resetVariables() {
		// reset values
		this.searchText = '';
		this.currentPage = 0;
	}

	async getStockList(addNewDataToList: boolean = false) {
		await this.storeService.getStoreListWithSearch(addNewDataToList, this.searchText, this.currentPage);
	}

	searchStock() {
		this.currentPage = 0;
		this.httpErrorInterceptor.disableLoader = true;
		// call search stock API
		// this.getStockList();
		this.httpErrorInterceptor.disableLoader = false;
	}

	async doRefresh(ev) {
		this.resetVariables();
		// get stock
		this.getStockList();
		if (ev.target) {
			ev.target.complete();
		}
	}

	// loads this function every time the user has scrolled bellow 75% of the page
	async loadDataOnScroll(ev) {
		this.currentPage += 1;
		await this.getStockList(true);
		ev.target.complete();
	}

	buttonRowClick(ev, stateData) {
		if (ev.clickedButtonData?.routerLink) {
			this.router.navigate([ev.clickedButtonData?.routerLink], {
				state: stateData,
			});
		} else if (ev.clickedButtonData.id === 'addShoppingCart') {
			this.addToCart(stateData);
		}
	}

	async addToCart(product: shopListType) {
		if (!this.cart.some((obj) => obj.id === product.id)) {
			this.cart.push({ ...product, quantity: 1 });
			this.popupHelper.showToast('Added item to cart.', 'success');
		} else {
			this.popupHelper.showToast('Item is already in the cart', 'warning');
		}
	}

	async showCategories() {
		this.popover = await this.popoverController.create({
			component: CategoriesComponent,
			componentProps: {},
			showBackdrop: false,
			cssClass: 'category-popover-class',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then((data) => {});
	}

	async showItemDetail() {
		this.popover = await this.popoverController.create({
			component: ViewItemComponent,
			componentProps: {},
			showBackdrop: false,
			cssClass: 'view-item-popover-class',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then((data) => {});
	}

	//Popover Functions:
	async showCart() {
		this.popover = await this.popoverController.create({
			component: CartPopoverComponent,
			componentProps: {
				cart: this.cart,
			},
			showBackdrop: false,
			cssClass: 'cart-popover-class',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then((data) => {
			// run if item has been added to cart
			if (data.data?.updatedCart) {
				this.cart = data.data.updatedCart;
			}
			// clear the cart after successful checkout
			if (data.data?.clearCart) {
				this.cart = [];
			}
		});
	}

	enlargeImage(id: number, urlOriginal: string) {
		// open the image viewer
		const viewer = new Viewer(document.getElementById(`image-${id}`), {
			url: 'data-fullImage',
			hidden: function () {
				viewer.destroy();
			},
		});
		viewer.show();
	}
}
