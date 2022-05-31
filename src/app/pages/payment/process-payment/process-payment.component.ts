import { DomSanitizer } from '@angular/platform-browser';
import { PaymentService } from './../../../../services/payment.service';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import MD5 from 'crypto-js/md5';

@Component({
	selector: 'app-process-payment',
	templateUrl: './process-payment.component.html',
	styleUrls: ['./process-payment.component.scss'],
})
export class ProcessPaymentComponent implements OnInit {
	@ViewChild('form') form: ElementRef;
	payGateInit: FormGroup;
	payGateProcess: FormGroup;

	secretKey = 'secret';
	reference = 'Test-Reference';

	paymentSetupDone: boolean = false;

	constructor(
		private paymentService: PaymentService,
		public location: Location,
		private formBuilder: FormBuilder,
		public domSanitizer: DomSanitizer
	) {
		this.payGateInit = this.formBuilder.group({
			PAYGATE_ID: ['10011072130', Validators.required],
			REFERENCE: [this.reference, Validators.required],
			AMOUNT: ['3299', Validators.required],
			CURRENCY: ['ZAR', Validators.required],
			RETURN_URL: ['https://www.google.co.za/', Validators.required],
			TRANSACTION_DATE: [new Date().toISOString(), Validators.required],
			LOCALE: ['en-us', Validators.required],
			COUNTRY: ['ZAF', Validators.required],
			EMAIL: ['support@paygate.co.za', [Validators.required, Validators.email]],
			PAY_METHOD: [''],
			PAY_METHOD_DETAIL: [''],
			NOTIFY_URL: [''],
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

	ionViewDidEnter() {
		this.paymentSetupDone = false;
		let passedData = this.location.getState();

		this.PaymentStart();
	}

	async PaymentStart() {
		// the check sum is calculated off the sum of all the values in the form
		let checksumString = '';
		for (const [key, value] of Object.entries(this.payGateInit.value)) {
			if (key !== 'CHECKSUM') {
				checksumString += value;
			}
		}
		// add the secret key to the checksum string
		checksumString += this.secretKey;
		// calculate the md5 hash of the checksum string
		this.payGateInit.controls['CHECKSUM'].setValue(MD5(checksumString));

		// submit payment information to paygate
		let results = await this.paymentService.initiatePaygatePayment(this.payGateInit.value);

		// if the payment was successful, redirect to the payment page
		this.payGateProcess.patchValue({
			PAY_REQUEST_ID: results.PAY_REQUEST_ID,
			CHECKSUM: MD5(results.PAYGATE_ID + results.PAY_REQUEST_ID + results.REFERENCE + this.secretKey).toString(),
		});

		// await this.paymentService.redirectPaygatePayment(this.payGateProcess.value);
		// this trigger the form to get the paygate html for the iframe
		setTimeout(() => {
			this.paymentSetupDone = true;
			this.form.nativeElement.submit();
		}, 500);
	}
}
