import { ActivatedRoute } from '@angular/router';
import { paygateQueryType, PaymentService } from '@services/payment.service';
import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';

interface statusType {
	code: number;
	desc: string;
	colorCode: string;
}

@Component({
	selector: 'app-payment-status',
	templateUrl: './payment-status.component.html',
	styleUrls: ['./payment-status.component.scss'],
})
export class PaymentStatusComponent implements OnInit {
	returnedStatus: statusType;
	errorOccurred: boolean = false;
	constructor(
		private paymentService: PaymentService,
		private location: Location,
		private activatedRoute: ActivatedRoute
	) {}

	ngOnInit() {
		// this is used to check if the page is loaded in an iframe. if it is them the top page will be redirected to the page in the iframe
		if (this.inIframe()) {
			window.top.location.href = window.location.href;
		}
	}

	// used to check if the page is loaded in an iframe.
	inIframe() {
		try {
			return window.self !== window.top;
		} catch (e) {
			return true;
		}
	}

	async ionViewWillEnter() {
		// reset values
		this.errorOccurred = false;

		// check if data was passed in url
		let PAY_REQUEST_ID = this.activatedRoute.snapshot.queryParamMap.get('PAY_REQUEST_ID');
		let TRANSACTION_STATUS = this.activatedRoute.snapshot.queryParamMap.get('TRANSACTION_STATUS');
		let CHECKSUM = this.activatedRoute.snapshot.queryParamMap.get('CHECKSUM');

		if (TRANSACTION_STATUS) {
			this.returnedStatus = this.returnTransactionStatusCode(Number(TRANSACTION_STATUS));
		} else {
			this.errorOccurred = true;
		}
	}

	returnTransactionStatusCode(transactionCode: number) {
		switch (transactionCode) {
			case 0:
				return {
					code: 0,
					desc: 'Not Done',
					colorCode: 'var(--ion-color-danger)',
				};
			case 1:
				return {
					code: 1,
					desc: 'Approved',
					colorCode: 'var(--ion-color-success)',
				};
			case 2:
				return {
					code: 2,
					desc: 'Declined',
					colorCode: 'var(--ion-color-danger)',
				};
			case 3:
				return {
					code: 3,
					desc: 'Cancelled',
					colorCode: 'var(--ion-color-danger)',
				};
			case 4:
				return {
					code: 4,
					desc: 'User Cancelled',
					colorCode: 'var(--ion-color-danger)',
				};
			case 5:
				return {
					code: 5,
					desc: 'Received by PayGate',
					colorCode: 'var(--ion-color-success)',
				};
			case 7:
				return {
					code: 7,
					desc: 'Settlement Voided',
					colorCode: 'var(--ion-color-danger)',
				};
			default:
				break;
		}
	}
}
