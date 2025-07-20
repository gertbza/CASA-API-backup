import { PopupHelper } from './../../utils/popup-helper';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { CartService, cartType } from '@services/cart.service';
import { LoggerService } from '@services/logger.service';
import { Router } from '@angular/router';
import { GlobalsService } from '@services/globals.service';
import { UntypedFormControl, Validators } from '@angular/forms';
import { paymentPassedDataType } from '@services/payment.service';
import { ValidatorsService } from 'app/core/services/validators.service';

@Component({
	selector: 'app-cart-popover',
	templateUrl: './cart-popover.component.html',
	styleUrls: ['./cart-popover.component.scss'],
})
export class CartPopoverComponent implements OnInit {
	cart: cartType = null;
	deliveryAddress: UntypedFormControl = new UntypedFormControl(null, [Validators.maxLength(255)]);
	errorLoadingData: boolean = false;
	loadingData: boolean = false;

	constructor(
		private popCtrl: PopoverController,
		private popupHelper: PopupHelper,
		public _cdr: ChangeDetectorRef,
		private cartService: CartService,
		private logger: LoggerService,
		private router: Router,
		public validatorsService: ValidatorsService
	) {}

	async ngOnInit() {}

	async ionViewWillEnter() {
		this.loadingData = true;
		this.errorLoadingData = false;
		// get cart
		this.cart = await this.cartService.getCart().catch((error) => {
			this.loadingData = false;
			this.errorLoadingData = true;
			throw error;
		});

		// set address
		if (this.cart?.deliverAddress) {
			this.deliveryAddress.setValue(this.cart.deliverAddress);
			this._cdr.detectChanges();
		}

		// check validation requirements
		this.addAddressRequired();

		// check if cart is status is 3
		if (this.cart?.cartStatusId === 3) {
			this.popupHelper.showConfirm(
				'Proceed with payment',
				'Payment process is incomplete. Would you like to cancel the payment process and cart or proceed with payment?',
				'Proceed',
				() => {
					this.resumePaymentProcess();
				},
				'Cancel',
				() => {
					this.cancelPayment();
				}
			);
		}

		this.loadingData = false;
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
		this.addAddressRequired();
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

	async addPlusOne(index: number) {
		await this.cartService.postAddPlusOne({
			cartId: this.cart.id,
			eventId: this.cart.events[index].id,
			plusOne: this.cart.events[index].cart_events.plusOneFC.value,
		});
		this.cart.events[index].cart_events.plusOne = this.cart.events[index].cart_events.plusOneFC.value;
	}

	calculateTotalCartPrice() {
		let totalCost = this.cart?.products?.reduce((a, b) => a + b?.price * b?.cart_products?.quantityFC.value, 0);
		totalCost += this.cart?.events?.reduce(
			(a, b) => a + Number(b?.currentUserPrice) + (b.cart_events.plusOneFC.value ? Number(b?.costForPlusOne) : 0),
			0
		);
		return totalCost;
	}

	validCheckOut() {
		return (
			this.cart?.products?.every((obj) => obj?.cart_products?.quantityFC.valid) &&
			this.cart?.products?.every(
				(obj) => obj?.cart_products?.quantityFC.value === obj?.cart_products?.quantity
			) &&
			this.cart?.events?.every(
				(obj) =>
					obj?.cart_events?.plusOneFC.valid && obj?.cart_events?.plusOneFC.value === obj?.cart_events?.plusOne
			) &&
			this.deliveryAddress.valid
		);
	}

	async checkOut() {
		let cartReference = await this.cartService.postCartCheckOut(this.cart.id, this.deliveryAddress.value);

		let stateData: paymentPassedDataType = {
			cartId: this.cart.id,
			AMOUNT: Math.round(this.calculateTotalCartPrice() * 100).toString(),
		};

		this.popCtrl.dismiss();
		this.router.navigate(['/app/tabs/payment'], {
			state: stateData,
		});
	}

	async resumePaymentProcess() {
		let stateData: paymentPassedDataType = {
			cartId: this.cart.id,
			AMOUNT: Math.round(this.calculateTotalCartPrice() * 100).toString(),
			resumePaymentProcess: true,
		};

		this.popCtrl.dismiss();
		this.router.navigate(['/app/tabs/payment'], {
			state: stateData,
		});
	}

	async cancelPayment() {
		await this.cartService.postCancelCart(this.cart.id);
		this.closePopover();
	}

	checkIfItemIsToBeDelivered() {
		return this.cart?.products?.some((obj) => obj.delivery === true);
	}
	addAddressRequired() {
		if (this.checkIfItemIsToBeDelivered()) {
			this.deliveryAddress.addValidators(Validators.required);
		} else {
			this.deliveryAddress.removeValidators(Validators.required);
		}
		this.deliveryAddress.updateValueAndValidity();
	}

	toNumber(number: string) {
		return Number(number);
	}
}
