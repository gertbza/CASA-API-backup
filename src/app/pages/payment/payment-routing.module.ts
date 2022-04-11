import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PaymentPage } from './payment.page';
import { ProcessPaymentComponent } from './process-payment/process-payment.component';

const routes: Routes = [
  {
    path: '',
    component: PaymentPage
  },
  {
    path: 'process-payment',
    component: ProcessPaymentComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PaymentPageRoutingModule {}
