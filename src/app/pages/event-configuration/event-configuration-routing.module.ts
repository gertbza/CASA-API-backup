import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { EventConfigurationPage } from './event-configuration.page';

const routes: Routes = [
	{
		path: '',
		component: EventConfigurationPage,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EventConfigurationPageRoutingModule {}
