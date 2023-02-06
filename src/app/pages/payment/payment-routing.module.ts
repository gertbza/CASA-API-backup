import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CanDeactivateGuard } from '@guards/canDeactivate.guard';
import { PaymentStatusComponent } from './payment-status/payment-status.component';

import { PaymentPage } from './payment.page';

const routes: Routes = [
	{
		path: '',
		component: PaymentPage,
		canDeactivate: [CanDeactivateGuard],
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
