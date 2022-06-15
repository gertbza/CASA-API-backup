import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PaymentPageRoutingModule } from './payment-routing.module';

import { PaymentPage } from './payment.page';
import { PaymentStatusComponent } from './payment-status/payment-status.component';
import { SharedModule } from '@shared/SharedModules/shared.module';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, SharedModule, PaymentPageRoutingModule, ReactiveFormsModule],
	declarations: [PaymentPage, PaymentStatusComponent],
})
export class PaymentPageModule {}
