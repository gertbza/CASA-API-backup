import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'app-payment',
	templateUrl: './payment.page.html',
	styleUrls: ['./payment.page.scss'],
})
export class PaymentPage implements OnInit {
	constructor(private router: Router) {}
	info: string;
	totalAmount: number = 250.25;
	ngOnInit() {}

	acceptConfirmation() {
		this.router.navigate(['app/tabs/payment/process-payment'], { state: { paymentDetails: this.totalAmount } });
	}
	testStatus() {
		this.router.navigate(['app/tabs/payment/payment-status'], { state: { paymentDetails: this.totalAmount } });
	}

	close() {
		this.router.navigate(['app/tabs/home']);
	}
}
