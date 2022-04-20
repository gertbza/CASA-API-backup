import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PaymentStatusComponent } from './payment-status/payment-status.component';

import { PaymentPage } from './payment.page';
import { ProcessPaymentComponent } from './process-payment/process-payment.component';

const routes: Routes = [
	{
		path: '',
		component: PaymentPage,
	},
	{
		path: 'process-payment',
		component: ProcessPaymentComponent,
	},
	{
		path: 'payment-status',
		component: PaymentStatusComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class PaymentPageRoutingModule {}
