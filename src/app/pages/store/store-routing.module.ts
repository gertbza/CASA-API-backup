import { ViewItemComponent } from './view-item/view-item.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { StorePage } from './store.page';
import { EditItemComponent } from './edit-item/edit-item.component';
import { OrdersComponent } from '@pages/orders/orders.component';

const routes: Routes = [
	{
		path: '',
		component: StorePage,
	},
	{
		path: 'detailed',
		component: ViewItemComponent,
	},
	{
		path: 'edit-item',
		component: EditItemComponent,
	},
	{
		path: 'orders',
		component: OrdersComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StorePageRoutingModule {}
