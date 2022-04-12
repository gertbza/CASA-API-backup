import { ViewItemComponent } from './view-item/view-item.component';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { StorePage } from './store.page';

const routes: Routes = [
	{
		path: '',
		component: StorePage,
	},
	{
		path: 'detailed',
		component: ViewItemComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class StorePageRoutingModule {}
