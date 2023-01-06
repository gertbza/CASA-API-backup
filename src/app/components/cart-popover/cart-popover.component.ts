import { PopupHelper } from './../../utils/popup-helper';
import { Component, OnInit, Input, ChangeDetectorRef } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { CartService, cartType } from '@services/cart.service';
import { cartItemsType, StoreService } from '@services/store.service';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-cart-popover',
	templateUrl: './cart-popover.component.html',
	styleUrls: ['./cart-popover.component.scss'],
})
export class CartPopoverComponent implements OnInit {
	cart: cartType = null;
	public totalCartValue: number = 0;
	needDelivery: boolean = false;
	deliveryAddress: string = '';

	constructor(
		private popCtrl: PopoverController,
		private popupHelper: PopupHelper,
		public _cdr: ChangeDetectorRef,
		private cartService: CartService
		private storeService: StoreService,	
		private logger: LoggerService,
	) {}

	async ngOnInit() {
		this.needDelivery = await this.checkAddress();
		this.logger.log('need delivery', this.needDelivery);
	}

	async ionViewWillEnter() {
		this.cart = await this.cartService.getCart();
	}

	closePopover(cart) {
		this.popCtrl.dismiss({ updatedCart: cart });
	}

	async removeItem(itemIndex) {
		// this.cart.splice(itemIndex, 1);
		this.needDelivery = await this.checkAddress();
	}

	calculateTotalCartPrice() {
		let totalCost = 0;
		// for (const item of this.cart) {
		// 	totalCost += item.price * item.quantity;
		// }
		return totalCost;
	}

	checkOut(cart) {
		this.popupHelper.showToast('Successful checkout', 'success');
		this.popCtrl.dismiss({ updatedCart: cart, checkout: true });
	}

	async checkAddress() {
		let check = false
		// for(let item of this.cart) {
		// 	let product = await this.storeService.getProduct(item.id);
		// 	if(product.delivery == true) {
		// 		check = true;
		// 		break;
		// 	}
		// }
		return check;
	}
}
