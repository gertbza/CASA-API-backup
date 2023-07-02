import { CategoriesComponent } from './categories/categories.component';
import { CartPopoverComponent } from '@components/cart-popover/cart-popover.component';
import { HttpErrorInterceptor } from './../../../services/http-error.interceptor';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { categoriesType, productType, shopListType, stockType, StoreService } from '@services/store.service';
import Viewer from 'viewerjs';
import { AuthGuard } from '@guards/auth.guard';
import { CartService } from '@services/cart.service';
import { IonicSlides } from '@ionic/angular';

import { Navigation, SwiperOptions } from 'swiper';

@Component({
	selector: 'app-store',
	templateUrl: './store.page.html',
	styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {
	@ViewChild('Slides') swiperRef: ElementRef | undefined;

	public searchText: any = '';
	private currentPage = 0;

	// cart
	public popover: any;

	// categories

	categories: categoriesType[] = [];
	selectedCategoryId: number = 0;
	public showLeftButton: boolean;
	public showRightButton: boolean = true;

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
		public logger: LoggerService,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		public storeService: StoreService,
		private httpErrorInterceptor: HttpErrorInterceptor,
		private cartService: CartService,
		public authGuard: AuthGuard
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.doRefresh(null);
	}

	resetVariables() {
		// reset values
		this.searchText = '';
		this.currentPage = 0;
	}

	async getStockList(addNewDataToList: boolean = false) {
		await this.storeService.getStoreListWithSearch(this.searchText, this.selectedCategoryId, this.currentPage);
	}

	searchStock() {
		this.currentPage = 0;
		// when searching reset category
		this.selectedCategoryId = 0;
		this.swiperRef?.nativeElement?.swiper.slideTo(0);

		this.httpErrorInterceptor.disableLoader = true;
		// call search stock API
		this.getStockList();
		this.httpErrorInterceptor.disableLoader = false;
	}

	async doRefresh(ev) {
		this.resetVariables();
		// reset values otherwise categories wont render correctly
		this.categories = [];
		this.categories = await this.storeService.getCategories();
		// get stock list
		this.getStockList();
		if (ev?.target) {
			ev.target.complete();
		}
	}

	// loads this function every time the user has scrolled bellow 75% of the page
	async loadDataOnScroll(ev) {
		this.currentPage += 1;
		let listLength = this.storeService.shopList?.length;
		await this.getStockList(true);
		if (listLength === this.storeService.shopList?.length) {
			this.currentPage -= 1;
		}

		ev.target.complete();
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
			this.doRefresh(null);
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
	public async filterData(categoryId: categoriesType) {
		// Handle what to do when a category is selected
		this.storeService.shopList = [];
		this.currentPage = 0;
		this.selectedCategoryId = categoryId.id;
		await this.getStockList();
		return this.storeService.shopList;
	}

	// Method executed when the slides are changed
	async slideChanged(ev) {
		if (await this.swiperRef?.nativeElement?.swiper.isBeginning) {
			this.showLeftButton = false;
		} else {
			this.showLeftButton = true;
		}
		if (await this.swiperRef?.nativeElement?.swiper.isEnd) {
			this.showRightButton = false;
		} else {
			this.showRightButton = true;
		}
	}

	// Method that shows the next slide
	public slideNext(): void {
		this.swiperRef?.nativeElement?.swiper.slideNext();
	}

	// Method that shows the previous slide
	public slidePrev(): void {
		this.swiperRef?.nativeElement?.swiper.slidePrev();
	}
}
