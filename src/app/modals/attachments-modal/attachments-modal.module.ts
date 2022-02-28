import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AttachmentsModalPageRoutingModule } from './attachments-modal-routing.module';

import { AttachmentsModalPage } from './attachments-modal.page';
import { SharedModule } from '@shared/SharedModules/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AttachmentsModalPageRoutingModule,
    SharedModule
  ],
  declarations: [AttachmentsModalPage]
})
export class AttachmentsModalPageModule {}
