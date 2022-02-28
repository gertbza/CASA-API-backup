import { Component, OnInit, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
	selector: 'app-cart-popover',
	templateUrl: './cart-popover.component.html',
	styleUrls: ['./cart-popover.component.scss'],
})
export class CartPopoverComponent implements OnInit {
	cartCreated: boolean = true;
	product: any = {};
	cart: any = [{ product: {}, qty: 0 }];

	purpose = null;
	vendor = null;
	client = null;
	notes = null;

	//*notes  price should be in product object retreived from API
	//TODO: Dynamify the maintain cart thingy; add option to increase qty in cart self
	public totalCartValue: number = 0;
	constructor(private popCtrl: PopoverController) {}

	ngOnInit() {}

	ionViewWillEnter() {
		if (this.product && this.cartCreated) {
			let itemAlreadyExist: boolean = false;

			this.cart.forEach((item) => {
				if (item.product.id === this.product.id) {
					itemAlreadyExist = true;
					item.qty += 1;
					return;
				}
			});
			if (!itemAlreadyExist) this.cart.push({ product: this.product, qty: 1 });
		}
		this.calculateTotalCartPrice();
	}

	closePopover(sendData) {
		this.popCtrl.dismiss({ updatedCart: sendData });
	}

	closePopoverCreateCart(cartCreat: boolean) {
		this.popCtrl.dismiss({ cartCreated: cartCreat });
	}

	removeItem(itemIndex) {
		this.cart.splice(itemIndex, 1);
		this.calculateTotalCartPrice();
	}

	calculateTotalCartPrice() {
		this.totalCartValue = 0;
		this.cart.forEach((item) => {
			this.totalCartValue += item.product.price * item.qty;
		});
	}
}
