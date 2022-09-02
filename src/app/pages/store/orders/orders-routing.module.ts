import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StorePage } from '@pages/store/store.page';
import { OrdersComponent } from './orders.component';

const routes: Routes = [
	{
		path: '',
		component: StorePage,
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
export class OrdersRoutingModule { }
