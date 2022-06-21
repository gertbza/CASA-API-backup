import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SupportPageRoutingModule } from './support-routing.module';

import { SupportPage } from './support.page';
import { SharedModule } from '@shared/SharedModules/shared.module';

@NgModule({
	imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule, SharedModule, SupportPageRoutingModule],
	declarations: [SupportPage],
})
export class SupportPageModule {}
