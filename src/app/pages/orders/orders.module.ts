import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EventsPageRoutingModule } from '@pages/events/events-routing.module';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { OrdersComponent } from './orders.component';
import { ItemListComponentComponent } from './item-list-component/item-list-component.component';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, SharedModule, EventsPageRoutingModule],
	declarations: [OrdersComponent, ItemListComponentComponent],
})
export class OrdersModule {}
