import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'app-payment',
	templateUrl: './payment.page.html',
	styleUrls: ['./payment.page.scss'],
})
export class PaymentPage implements OnInit {
	constructor() {}
	info: string;
	totalAmount: number = 250.25;
	ngOnInit() {
		this.info = `You are about to process a payment for the events/items you selected. When you click the ACCEPT button below, you will be redirected to a secure payment gateway where your selected payment method will to processed.
    \n Once the payment is completed, you can return to CASA Events app, where your payment will be reflected.`;
	}

	acceptConfirmation() {}
}
