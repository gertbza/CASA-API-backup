import { ViewItemComponent } from './view-item/view-item.component';
import { CategoriesComponent } from './categories/categories.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { StorePageRoutingModule } from './store-routing.module';

import { StorePage } from './store.page';
import { SharedModule } from '@shared/SharedModules/shared.module';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, SharedModule, StorePageRoutingModule],
	declarations: [StorePage, CategoriesComponent, ViewItemComponent],
})
export class StorePageModule {}
