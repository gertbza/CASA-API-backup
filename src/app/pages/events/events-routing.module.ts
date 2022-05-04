import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EventConfigurationPage } from '@pages/event-configuration/event-configuration.page';
import { EventDetailComponent } from '@pages/events/event-detail/event-detail.component';
import { EventsPage } from './events.page';

const routes: Routes = [
  {
    path: '',
    component: EventsPage
  },
  {
    path: 'event-detail',
    component: EventConfigurationPage,
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class EventsPageRoutingModule {}
