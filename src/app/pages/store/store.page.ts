import { CategoriesComponent } from './categories/categories.component';
import { CartPopoverComponent } from '@components/cart-popover/cart-popover.component';
import { HttpErrorInterceptor } from './../../../services/http-error.interceptor';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { PopoverController, SegmentCustomEvent } from '@ionic/angular';
import { categoriesType, shopListType, stockType, StoreService } from '@services/store.service';
import Viewer from 'viewerjs';
import { AuthGuard } from '@guards/auth.guard';
import { CartService } from '@services/cart.service';

@Component({
	selector: 'app-store',
	templateUrl: './store.page.html',
	styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {
	searchText: any = '';
	private page = 0;
	allDataLoaded: boolean = false;
	shopList: Array<stockType> = [];

	// cart
	public popover: any;

	// categories
	categories: categoriesType[] = [];
	selectedCategoryId: number = 0;

	buttonArray: Array<buttonRowObj> = [
		{
			id: 'addShoppingCart',
			icon: 'cart-outline',
			name: 'Add to cart',
			authIndex: 'allowed',
			excludedStatues: [1],
		},
		{
			id: 'Delete',
			icon: 'trash-outline',
			name: 'Delete',
			authIndex: '3a',
			excludedStatues: [],
		},
		{
			id: 'Edit',
			icon: 'pencil-outline',
			name: 'Edit',
			authIndex: '3c',
			excludedStatues: [],
			routerLink: '/app/tabs/store/edit-item',
		},
		{
			id: 'Copy',
			icon: 'copy-outline',
			name: 'Copy',
			authIndex: '3d',
			excludedStatues: [],
		},
	];

	constructor(
		private router: Router,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		private storeService: StoreService,
		private cartService: CartService,
		public authGuard: AuthGuard
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.completeRefresh(null);
	}

	completeRefresh(event) {
		this.resetVariables();
		this.refreshData(event);
	}

	async resetVariables() {
		this.page = 0;
		this.allDataLoaded = false;
		this.searchText = '';
		this.selectedCategoryId = 0;
	}

	async refreshData(event) {
		this.logger.debug('Refreshing Users page data');

		this.categories = await this.storeService.getCategories();

		await this.fetchData().catch((error) => {
			if (event) event.target.complete();
		});

		if (event) event.target.complete();
	}

	handleSearch(event) {
		this.page = 0;
		this.searchText = event?.detail?.value ? event?.detail?.value : '';
		this.allDataLoaded = false;

		this.fetchData();
	}

	async handleScroll(event) {
		this.page++;
		await this.fetchData(false).catch((error) => {
			if (event) event.target.complete();
		});

		if (event) event.target.complete();
	}

	async fetchData(newData: boolean = true) {
		let data = await this.storeService.getStoreListWithSearch(this.searchText, this.selectedCategoryId, this.page);

		if (newData) {
			this.shopList = data;
		} else if (data && data.length > 0) {
			this.shopList = this.shopList.concat(data);
		}
		if (data.length === 0) {
			this.allDataLoaded = true;
			this.logger.debug('No more messages to load');
			this.popupHelper.showToast('All messages have been loaded.', 'success');
		}
	}

	// this function is called when the user clicks on the button row
	buttonRowClick(ev, stateData) {
		if (ev.clickedButtonData?.routerLink) {
			this.router.navigate([ev.clickedButtonData?.routerLink], {
				state: stateData,
			});
		} else if (ev.clickedButtonData.id === 'addShoppingCart') {
			this.addToCart(stateData);
		} else if (ev.clickedButtonData.id === 'Delete') {
			this.removeItem(stateData);
		} else if (ev.clickedButtonData.id === 'Copy') {
			this.copyItem(ev, stateData);
		}
	}

	// remove item from from list
	removeItem(product: shopListType) {
		this.storeService.deleteProduct(product.id).then((res) => {
			this.completeRefresh(null);
		});
	}

	copyItem(ev, product: shopListType) {
		let productCopy = { ...product };
		productCopy.id = null;
		this.router.navigate(['/app/tabs/store/edit-item'], {
			state: productCopy,
		});
	}

	// add item to cart
	async addToCart(product: shopListType) {
		await this.cartService.postProductToCart({ productId: product.id, quantity: 1, newItem: true });
	}

	// open categories popover
	async showCategories() {
		this.popover = await this.popoverController.create({
			component: CategoriesComponent,
			componentProps: {},
			showBackdrop: false,
			cssClass: 'popover-width-large',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then(async (data) => {
			if (data.data?.updatedCategories) {
				// reset values otherwise categories wont render correctly
				this.categories = [];
				this.categories = await this.storeService.getCategories();
			}
		});
	}

	//Popover Cart
	async showCart() {
		this.popover = await this.popoverController.create({
			component: CartPopoverComponent,
			componentProps: {},
			showBackdrop: false,
			cssClass: 'popover-width-large',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then((data) => {});
	}

	calculateTotalCartPrice() {
		let totalCost = 0;
		// for (const item of this.cart) {
		// 	totalCost += item.price * item.quantity;
		// }
		return totalCost;
	}

	enlargeImage(id: number, urlOriginal: string) {
		// open the image viewer
		this.logger.log('the product image element ', document.getElementById(`image-${id}`));
		if (document.getElementById(`image-${id}`).getAttributeNode('src').value != '/assets/noImage.jpg') {
			const viewer = new Viewer(document.getElementById(`image-${id}`), {
				url: 'data-fullImage',
				hidden: function () {
					viewer.destroy();
				},
			});
			viewer.show();
		}
	}

	checkQty(product: stockType) {
		return Number(product?.bookedQty) >= product?.stockCount;
	}

	addToCartString(product: stockType) {
		let string = '<br>';
		if (this.checkQty(product)) {
			string += '(Sold out)';
		}
		return string;
	}

	// ====================slider=====================
	public async filterData(event: SegmentCustomEvent) {
		this.resetVariables();
		this.selectedCategoryId = Number(event.detail.value);
		await this.refreshData(null);
	}
}
