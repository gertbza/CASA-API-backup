import { ViewItemComponent } from './view-item/view-item.component';
import { CategoriesComponent } from './categories/categories.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { StorePageRoutingModule } from './store-routing.module';

import { StorePage } from './store.page';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { EditItemComponent } from './edit-item/edit-item.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@NgModule({
	imports: [CommonModule, ReactiveFormsModule, FormsModule, IonicModule, SharedModule, StorePageRoutingModule],
	declarations: [StorePage, CategoriesComponent, ViewItemComponent, EditItemComponent],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class StorePageModule {}
