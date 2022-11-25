import { PopupHelper } from './../../utils/popup-helper';
import { Component, OnInit, Input, ChangeDetectorRef } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { CartService, cartType } from '@services/cart.service';

@Component({
	selector: 'app-cart-popover',
	templateUrl: './cart-popover.component.html',
	styleUrls: ['./cart-popover.component.scss'],
})
export class CartPopoverComponent implements OnInit {
	cart: cartType = null;
	public totalCartValue: number = 0;

	deliveryAddress: string = '';

	constructor(
		private popCtrl: PopoverController,
		private popupHelper: PopupHelper,
		public _cdr: ChangeDetectorRef,
		private cartService: CartService
	) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.cart = await this.cartService.getCart();
	}

	closePopover(cart) {
		this.popCtrl.dismiss({ updatedCart: cart });
	}

	removeItem(itemIndex) {
		// this.cart.splice(itemIndex, 1);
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
}
