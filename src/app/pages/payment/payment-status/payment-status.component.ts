import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'app-payment-status',
	templateUrl: './payment-status.component.html',
	styleUrls: ['./payment-status.component.scss'],
})
export class PaymentStatusComponent implements OnInit {
	path: string ;
	activateBack: string = 'true';
  returnedStatus:any
	constructor() {}

	ngOnInit() {
		this.path = '/app/tabs/home';
    this.returnedStatus =  this.returnTransactionStatusCode(2);
	}

	returnTransactionStatusCode(transactionCode) {
		switch (transactionCode) {
			case 0:
				return {
					code: 0,
					desc: 'Not Done',
          colorCode:""
				};
        case 1:
				return {
					code: 1,
					desc: 'Approved',
          colorCode:"var(--ion-color-success)"
				};
        case 2:
				return {
					code:2,
					desc: 'Declined',
          colorCode:"var(--ion-color-danger)"
				};
        case 3:
				return {
					code: 3,
					desc: 'Cancelled',
				};
        case 4:
				return {
					code: 4,
					desc: 'User Cancelled',
				};
        case 5:
				return {
					code: 5,
					desc: 'Received by PayGate',
          colorCode:"var(--ion-color-danger)"
				};
        case 7:
				return {
					code: 7,
					desc: 'Settlement Voided',
				}; 
			default:
				break;
		}
	}
}
