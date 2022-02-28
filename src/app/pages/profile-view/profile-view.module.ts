import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ViewProfileReadOnlyPageRoutingModule } from './profile-view-routing.module';

import { ViewProfileReadOnlyPage } from './profile-view.page';
import { SharedModule } from '../../../shared/SharedModules/shared.module'

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
     ReactiveFormsModule,
    IonicModule,
    SharedModule,
    ViewProfileReadOnlyPageRoutingModule
  ],
  declarations: [ViewProfileReadOnlyPage]
})
export class ViewProfileReadOnlyPageModule { }
