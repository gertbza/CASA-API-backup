import { ViewItemComponent } from './view-item/view-item.component';
import { CategoriesComponent } from './categories/categories.component';
import { CartPopoverComponent } from '@components/cart-popover/cart-popover.component';
import { HttpErrorInterceptor } from './../../../services/http-error.interceptor';
import { Component, OnInit, ViewChild } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { IonSlides, PopoverController } from '@ionic/angular';
import { cartItemsType, categoriesType, shopListType, stockType, StoreService } from '@services/store.service';
import Viewer from 'viewerjs';
import { Location } from '@angular/common';
import { FileService } from '@services/file.service';
import { AuthGuard } from '@guards/auth.guard';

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

	// categories
	@ViewChild('Slides') slides: IonSlides;
	categories: categoriesType[] = [];
	selectedCategoryId: number = 0;
	public showLeftButton: boolean;
	public showRightButton: boolean = true;

	buttonArray: Array<buttonRowObj> = [
		{
			id: 'addShoppingCart',
			icon: 'cart-outline',
			name: 'Add to Shopping Cart',
			authIndex: ['9a3', '9a6'],
			excludedStatues: [1],
		},
	];

	editingRights: boolean = true;

	constructor(
		private router: Router,
		public logger: LoggerService,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		public storeService: StoreService,
		private httpErrorInterceptor: HttpErrorInterceptor,
		private location: Location,
		private fileServices: FileService,
		public authGuard: AuthGuard
	) {}

	ngOnInit() {}
	
	addButtonsBasedOnRights(){
		if(this.editingRights){
			if(this.authGuard.canDisplay('3a') ){
				this.buttonArray.push(
					{
					id: 'Delete',
					icon: 'trash-outline',
					name: 'Delete',
					authIndex: '',
					excludedStatues: [],
				})
			}
			if(this.authGuard.canDisplay('3b')){
				this.buttonArray.push(
				{
					id: 'Edit',
					icon: 'pencil-outline',
					name: 'Edit',
					authIndex: '',
					excludedStatues: [],
					routerLink: '/app/tabs/store/edit-item',
				})
			}
	
			if(this.authGuard.canDisplay('3d')){
				this.buttonArray.push(
				{
					id: 'Copy',
					icon: 'copy-outline',
					name: 'Copy',
					authIndex: '',
					excludedStatues: [],
				})
			}
		}
	}
	async ionViewWillEnter() {
		// Get user rights
		this.addButtonsBasedOnRights();

		let passedProductData = <any>this.location.getState();
		if (passedProductData?.addToCart) {
			this.addToCart(passedProductData?.productDetails);
		}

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
		this.slides.slideTo(0);

		this.httpErrorInterceptor.disableLoader = true;
		// call search stock API
		this.getStockList();
		this.httpErrorInterceptor.disableLoader = false;
	}

	async doRefresh(ev) {
		this.resetVariables();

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
		let index = this.storeService.shopList.findIndex((obj) => obj.id === product.id);
		if (index > -1) {
			this.storeService.shopList.splice(index, 1);
		}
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
		if (!this.cart.some((obj) => obj.id === product.id)) {
			this.cart.push({ ...product, quantity: 1 });
			this.popupHelper.showToast('Added item to cart.', 'success');
		} else {
			this.popupHelper.showToast('Item is already in the cart', 'warning');
		}
	}

	// open categories popover
	async showCategories() {
		this.popover = await this.popoverController.create({
			component: CategoriesComponent,
			componentProps: {
				categories: this.categories,
			},
			showBackdrop: false,
			cssClass: 'popover-width-large',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then((data) => {
			if (data.data?.updatedCategories) {
				this.categories = data.data.updatedCategories;
			}
		});
	}

	//Popover Functions:
	async showCart() {
		this.popover = await this.popoverController.create({
			component: CartPopoverComponent,
			componentProps: {
				cart: this.cart,
			},
			showBackdrop: false,
			cssClass: 'popover-width-large',
			backdropDismiss: false,
			translucent: true,
		});

		this.popover.present();
		await this.popover.onDidDismiss().then((data) => {
			// run if item has been added to cart
			// if (data.data?.updatedCart) {
			this.cart = data.data.updatedCart;
			// }
			// clear the cart after successful checkout
			if (data.data?.checkout) {
				this.router.navigate(['/app/tabs/payment'], {
					state: {
						REFERENCE: 'CASAAppPayment&userId=4&cartId=6',
						AMOUNT: Math.round(this.calculateTotalCartPrice() * 100).toString(),
					},
				});
				this.cart = [];
			}
		});
	}

	calculateTotalCartPrice() {
		let totalCost = 0;
		for (const item of this.cart) {
			totalCost += item.price * item.quantity;
		}
		return totalCost;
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
		if (await this.slides.isBeginning()) {
			this.showLeftButton = false;
		} else {
			this.showLeftButton = true;
		}
		if (await this.slides.isEnd()) {
			this.showRightButton = false;
		} else {
			this.showRightButton = true;
		}
	}

	// Method that shows the next slide
	public slideNext(): void {
		this.slides.slideNext();
	}

	// Method that shows the previous slide
	public slidePrev(): void {
		this.slides.slidePrev();
	}
}
