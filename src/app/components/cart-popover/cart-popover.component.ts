import { PopupHelper } from './../../utils/popup-helper';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { CartService, cartType } from '@services/cart.service';
import { LoggerService } from '@services/logger.service';
import { Router } from '@angular/router';
import { GlobalsService } from '@services/globals.service';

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
		private cartService: CartService,
		private logger: LoggerService,
		private router: Router,
		private globalsService: GlobalsService
	) {}

	async ngOnInit() {}

	async ionViewWillEnter() {
		// get cart
		this.cart = await this.cartService.getCart();
	}

	closePopover() {
		this.popCtrl.dismiss();
	}

	async removeProduct(itemIndex: number) {
		// API call
		await this.cartService.deleteItemFromCart({
			productId: this.cart.products[itemIndex].id,
		});
		// remove index from array
		this.cart.products.splice(itemIndex, 1);
	}
	async removeEvent(itemIndex: number) {
		// API call

		await this.cartService.deleteItemFromCart({
			eventId: this.cart.events[itemIndex].id,
		});
		// remove index from array

		this.cart.events.splice(itemIndex, 1);
	}

	async updateQty(index: number) {
		await this.cartService.postProductToCart({
			productId: this.cart.products[index].id,
			quantity: this.cart.products[index].cart_products.quantityFC.value,
		});
		this.cart.products[index].cart_products.quantity = this.cart.products[index].cart_products.quantityFC.value;
		this.popupHelper.showToast('Successfully updated quantity', 'success');
	}

	calculateTotalCartPrice() {
		let totalCost = this.cart?.products?.reduce((a, b) => a + b?.price * b?.cart_products?.quantityFC.value, 0);
		totalCost += this.cart?.events?.reduce((a, b) => a + b?.cart_events?.price, 0);

		return totalCost;
	}

	validCheckOut() {
		return (
			this.cart?.products?.every((obj) => obj?.cart_products?.quantityFC.valid) &&
			this.cart?.products?.every((obj) => obj?.cart_products?.quantityFC.value === obj?.cart_products?.quantity)
		);
	}

	async checkOut() {
		this.popupHelper.showToast('Successful checkout', 'success');
		this.popCtrl.dismiss();

		await this.cartService.postCartCheckOut(this.cart.id);

		this.router.navigate(['/app/tabs/payment'], {
			state: {
				// REFERENCE: `CASAAppPayment&userId=${this.globalsService.configData.userId}&cartId=${this.cart.id}`,
				REFERENCE: `cartId${this.cart.id}`,
				AMOUNT: Math.round(this.calculateTotalCartPrice() * 100).toString(),
			},
		});
	}
}
