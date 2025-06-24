import { PaymentService, paymentPassedDataType } from '@services/payment.service';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-payment',
	templateUrl: './payment.page.html',
	styleUrls: ['./payment.page.scss'],
})
export class PaymentPage implements OnInit {
	@ViewChild('form') form: ElementRef;

	// forms
	payGateInit = this.formBuilder.group({
		cartId: [null as number, Validators.required],
		amount: [null as number, Validators.required],
		currency: ['ZAR', Validators.required],
	});
	payGateProcess = this.formBuilder.group({
		PAY_REQUEST_ID: ['', Validators.required],
		CHECKSUM: ['', Validators.required],
	});

	// flags
	error: boolean = false;
	redirect: boolean = false;

	constructor(
		private paymentService: PaymentService,
		private location: Location,
		private formBuilder: FormBuilder,
		private router: Router,
		private logger: LoggerService
	) {}

	ngOnInit() {}

	async ionViewDidEnter() {
		// reset values on page load
		this.error = false;

		// pass payment information for paygate
		let passedData: paymentPassedDataType = this.location.getState() as paymentPassedDataType;

		if (passedData.cartId && passedData.AMOUNT) {
			this.payGateInit.patchValue({
				cartId: passedData.cartId,
				amount: parseInt(passedData.AMOUNT),
			});
		}
	}

	ionViewWillEnter() {
		// pass payment information for paygate
		let passedData: paymentPassedDataType = this.location.getState() as paymentPassedDataType;

		// if not all the information is provided the go back to the store
		if ((!passedData.cartId || !passedData.AMOUNT) && !passedData?.resumePaymentProcess) {
			this.error = true;
			this.router.navigate(['/app/tabs/store']);
		}
	}

	async PaymentStart() {
		this.error = false;
		this.redirect = true;

		try {
			// Call backend to initiate PayGate payment
			const { PAY_REQUEST_ID, CHECKSUM } = await this.paymentService.paygateInitiate(
				this.payGateInit.value.cartId,
				this.payGateInit.value.amount
			);
			this.completePayment(PAY_REQUEST_ID, CHECKSUM);
		} catch (error) {
			this.logger.error('Payment initiation failed', error);
			this.error = true;
			this.redirect = false;
		}
	}

	completePayment(payRequestId: string, checksum: string) {
		// Set form values for PayGate
		this.payGateProcess.controls['PAY_REQUEST_ID'].setValue(payRequestId);
		this.payGateProcess.controls['CHECKSUM'].setValue(checksum);

		// submit the form to paygate
		this.form.nativeElement.submit();
	}
}
