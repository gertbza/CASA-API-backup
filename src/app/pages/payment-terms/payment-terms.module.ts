import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { PaymentTermsPageRoutingModule } from './payment-terms-routing.module';

import { PaymentTermsPage } from './payment-terms.page';
import { SharedModule } from '@shared/SharedModules/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    PaymentTermsPageRoutingModule,
    SharedModule
  ],
  declarations: [PaymentTermsPage]
})
export class PaymentTermsPageModule {}
