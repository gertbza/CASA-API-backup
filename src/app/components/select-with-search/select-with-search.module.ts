import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SelectWithSearchRoutingModule } from './select-with-search-routing.module';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '@shared/SharedModules/shared.module';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SelectWithSearchRoutingModule,
    IonicModule,
    SharedModule,
  ]
})
export class SelectWithSearchModule { }
