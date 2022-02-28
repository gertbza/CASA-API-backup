import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { GlobalEntryPageRoutingModule } from './global-entry-routing.module';
import { GlobalEntryPage } from './global-entry.page';

import { SharedModule } from '@shared/SharedModules/shared.module';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GlobalEntryPageRoutingModule,
    SharedModule
  ],
  declarations: [
    GlobalEntryPage
  ]
})
export class GlobalEntryPageModule {}
