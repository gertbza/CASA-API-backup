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
	loading = true;
	constructor(private paymentService: PaymentService, private location: Location) {}

	ngOnInit() {}

	async ionViewWillEnter() {
		// reset values
		this.errorOccurred = false;
		this.loading = true;

		// get passed data
		let passedData = await this.location.getState();
		// TODO get data from passed data
		let object: paygateQueryType = {
			PAYGATE_ID: '10011072130',
			PAY_REQUEST_ID: '5FF70857-452E-7943-9CE5-E7493239D899',
			REFERENCE: 'Test-Reference',
			CHECKSUM: '3b1879f96f3d8fb95c989ccec4e9a49c',
		};

		let response = await this.paymentService.getPaygatePaymentStatues(object).catch((err) => {
			this.errorOccurred = true;
			this.loading = false;
			throw err;
		});
		this.loading = false;
		this.returnedStatus = this.returnTransactionStatusCode(Number(response.TRANSACTION_STATUS));
	}

	returnTransactionStatusCode(transactionCode) {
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
