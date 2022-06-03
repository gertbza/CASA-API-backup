import { DomSanitizer } from '@angular/platform-browser';
import { PaymentService } from './../../../services/payment.service';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef, SecurityContext } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import MD5 from 'crypto-js/md5';
import { PopupHelper } from '@utils/popup-helper';
import { Router } from '@angular/router';

@Component({
	selector: 'app-payment',
	templateUrl: './payment.page.html',
	styleUrls: ['./payment.page.scss'],
})
export class PaymentPage implements OnInit {
	@ViewChild('form') form: ElementRef;
	payGateInit: FormGroup;
	payGateProcess: FormGroup;

	paymentSetupDone: boolean = false;

	constructor(
		private paymentService: PaymentService,
		public location: Location,
		private formBuilder: FormBuilder,
		public domSanitizer: DomSanitizer,
		private popupHelper: PopupHelper,
		private router: Router
	) {
		this.payGateInit = this.formBuilder.group({
			PAYGATE_ID: ['10011072130', Validators.required],
			REFERENCE: ['', Validators.required],
			AMOUNT: ['3299', Validators.required],
			CURRENCY: ['ZAR', Validators.required],
			RETURN_URL: ['http://dev.smartmob:3000/paygate', Validators.required],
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

	ionViewWillEnter() {
		this.paymentSetupDone = false;
		// pass payment information for paygate
		let passedData = this.location.getState();

		this.payGateInit.patchValue({
			REFERENCE: 'Test-Reference',
			AMOUNT: '3299',
			CURRENCY: 'ZAR',
			RETURN_URL: 'http://dev.smartmob:3000/paygate',
			TRANSACTION_DATE: new Date().toISOString(),
			EMAIL: 'support@paygate.co.za',
		});
	}

	ionViewDidEnter() {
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
		checksumString += this.paymentService.secretKey;
		// calculate the md5 hash of the checksum string
		this.payGateInit.controls['CHECKSUM'].setValue(MD5(checksumString));

		// submit payment information to paygate
		let results = await this.paymentService.initiatePaygatePayment(this.payGateInit.value);

		// didn't use patchValues because the value update took too long to propagate, this meant that no values were sent when the form was submitted
		this.form.nativeElement.PAY_REQUEST_ID.value = results.PAY_REQUEST_ID;
		this.form.nativeElement.CHECKSUM.value = MD5(
			results.PAYGATE_ID + results.PAY_REQUEST_ID + results.REFERENCE + this.paymentService.secretKey
		).toString();

		// closes the loading screen
		this.paymentSetupDone = true;
		// submit the form to paygate
		this.form.nativeElement.submit();
	}

	cancelPayment() {
		this.popupHelper.showConfirm(
			'Cancel payment',
			'If you proceed, the current payment will be canceled. Do you want to proceed?',
			'Accept',
			() => {
				window.onbeforeunload = null;
				this.router.navigate(['/app/tabs/store'], {
					state: {},
				});
			},
			'Decline',
			() => {}
		);
	}
}
