import { GlobalsService } from '@services/globals.service';
import { DomSanitizer } from '@angular/platform-browser';
import { PaymentService, paymentPassedDataType } from '@services/payment.service';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef, SecurityContext } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import md5 from 'crypto-js/md5';
import { PopupHelper } from '@utils/popup-helper';
import { Router } from '@angular/router';
// var md5 = require('md5');
// import md5 from 'md5';
import { environment } from 'environments/environment';
import { CartService } from '@services/cart.service';
// import { CanComponentDeactivate } from '@guards/canDeactivate.guard';

@Component({
	selector: 'app-payment',
	templateUrl: './payment.page.html',
	styleUrls: ['./payment.page.scss'],
})
export class PaymentPage implements OnInit {
	@ViewChild('form') form: ElementRef;
	@ViewChild('iframe') iframe: ElementRef;
	payGateInit: UntypedFormGroup;
	payGateProcess: UntypedFormGroup;
	cartId: number = null;

	paymentSetupDone: boolean = false;
	paymentAmountApproved: boolean = false;

	error = false;
	newPayment: boolean = false;

	constructor(
		private paymentService: PaymentService,
		public location: Location,
		private formBuilder: UntypedFormBuilder,
		public domSanitizer: DomSanitizer,
		private popupHelper: PopupHelper,
		private router: Router,
		private globalsService: GlobalsService,
		private cartService: CartService
	) {
		this.payGateInit = this.formBuilder.group({
			PAYGATE_ID: [this.globalsService.paygateId, Validators.required],
			REFERENCE: ['', Validators.required],
			AMOUNT: ['', Validators.required],
			CURRENCY: ['ZAR', Validators.required],
			RETURN_URL: [`${this.globalsService.baseUrl}/dyn/paygate-redirect`, Validators.required],
			TRANSACTION_DATE: [new Date().toISOString(), Validators.required],
			LOCALE: ['en-us', Validators.required],
			COUNTRY: ['ZAF', Validators.required],
			EMAIL: ['support@paygate.co.za', [Validators.required, Validators.email]],
			PAY_METHOD: [''],
			PAY_METHOD_DETAIL: [''],
			NOTIFY_URL: [`${this.globalsService.baseUrl}/dyn/paygate-notify`, Validators.required],
			USER1: [''],
			USER2: [''],
			USER3: [''],
			VAULT_ID: [''],
			VAULT: [''],
			CHECKSUM: ['', Validators.required],
		});

		this.payGateProcess = this.formBuilder.group({
			PAY_REQUEST_ID: ['', Validators.required],
			CHECKSUM: ['', Validators.required],
		});
	}

	ngOnInit() {}

	async ionViewDidEnter() {
		// reset values on page load
		this.paymentSetupDone = false;
		this.error = false;
		this.paymentAmountApproved = false;
		this.newPayment = true;

		// pass payment information for paygate
		let passedData: paymentPassedDataType = this.location.getState() as paymentPassedDataType;

		// if (!environment.production)
		// this.payGateInit.controls.RETURN_URL.setValue('http://dev.smartmob:8100/dyn/paygate-redirect');
		// this.payGateInit.controls.NOTIFY_URL.setValue('http://dev.smartmob:8100/dyn/paygate-redirect');

		this.cartId = passedData.cartId;
		if (passedData.REFERENCE && passedData.AMOUNT) {
			this.payGateInit.patchValue({
				REFERENCE: passedData.REFERENCE,
				AMOUNT: passedData.AMOUNT,
				CURRENCY: 'ZAR',
				TRANSACTION_DATE: new Date().toISOString(),
				EMAIL: 'support@paygate.co.za',
			});
		} else if (passedData?.resumePaymentProcess) {
			// get cart
			let cart = await this.cartService.getCart();

			if (cart.payRequestId) {
				this.paymentAmountApproved = true;
				// didn't use patchValues because the value update took too long to propagate, this meant that no values were sent when the form was submitted
				this.form.nativeElement.PAY_REQUEST_ID.value = cart.payRequestId;
				this.form.nativeElement.CHECKSUM.value = md5(
					this.globalsService.paygateId +
						cart.payRequestId +
						cart.reference +
						environment.paygateSecret.toString()
				).toString();

				// closes the loading screen
				this.paymentSetupDone = true;
				// submit the form to paygate
				this.form.nativeElement.submit();
			} else {
				this.newPayment = false;

				this.payGateInit.patchValue({
					REFERENCE: cart.reference,
					AMOUNT: Number(cart.totalAmountAtCheckout) * 100,
					CURRENCY: 'ZAR',
					TRANSACTION_DATE: new Date().toISOString(),
					EMAIL: 'support@paygate.co.za',
				});
			}
		}
	}

	ionViewWillEnter() {
		// pass payment information for paygate
		let passedData: paymentPassedDataType = this.location.getState() as paymentPassedDataType;

		// if not all the information is provided the go back to the store
		if ((!passedData.REFERENCE || !passedData.AMOUNT) && !passedData?.resumePaymentProcess) {
			this.error = true;
			this.paymentSetupDone = true;
			this.router.navigate(['/app/tabs/store']);
		}
	}

	ionViewDidLeave() {
		// clears iframe
		if (this.iframe?.nativeElement) {
			this.iframe.nativeElement.src = 'about:blank';
		}
	}

	canDeactivate() {
		if (this.paymentAmountApproved && !this.error) {
			this.popupHelper.showAlert(
				'Not allowed',
				'Please do not navigate away from this page while payment is in progress.'
			);
			return false;
		}
		return true;
	}

	async PaymentStart() {
		this.paymentAmountApproved = true;

		try {
			// start of the payment Init, used to check amount
			if (this.newPayment) {
				await this.paymentService.postTotalAmountCheck(this.cartId, this.payGateInit.value.AMOUNT);
			}

			// the check sum is calculated off the sum of all the values in the form
			let checksumString = '';
			for (const [key, value] of Object.entries(this.payGateInit.value)) {
				if (key !== 'CHECKSUM') {
					checksumString += value;
				}
			}
			// add the secret key to the checksum string
			checksumString += environment.paygateSecret.toString();
			// calculate the md5 hash of the checksum string

			this.payGateInit.controls['CHECKSUM'].setValue(md5(checksumString));
			// submit payment information to paygate
			let results = await this.paymentService.initiatePaygatePayment(this.payGateInit.value);

			await this.paymentService.postCartPaygateInit(this.cartId, results.PAY_REQUEST_ID);

			// didn't use patchValues because the value update took too long to propagate, this meant that no values were sent when the form was submitted
			this.form.nativeElement.PAY_REQUEST_ID.value = results.PAY_REQUEST_ID;
			this.form.nativeElement.CHECKSUM.value = md5(
				results.PAYGATE_ID + results.PAY_REQUEST_ID + results.REFERENCE + environment.paygateSecret.toString()
			).toString();
		} catch (error) {
			// closes the loading screen
			this.paymentSetupDone = true;
			this.error = true;
			throw error;
		}

		// closes the loading screen
		this.paymentSetupDone = true;
		// submit the form to paygate
		this.form.nativeElement.submit();
	}

	async cancelPayment() {
		// if (this.error) {
		// 	window.onbeforeunload = null;
		// 	this.router.navigate(['/app/tabs/store'], {
		// 		state: {},
		// 	});
		// 	return;
		// }
		// this.popupHelper.showConfirm(
		// 	'Cancel payment',
		// 	'If you proceed, the current payment will be canceled. Do you want to proceed?',
		// 	'Accept',
		// 	() => {
		// 		window.onbeforeunload = null;
		// 		this.router.navigate(['/app/tabs/store'], {
		// 			state: {},
		// 		});
		// 	},
		// 	'Decline',
		// 	() => {}
		// );
	}
}
