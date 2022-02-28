import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ViewProfileReadOnlyPage } from './profile-view.page';

const routes: Routes = [
  {
    path: '',
    component: ViewProfileReadOnlyPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ViewProfileReadOnlyPageRoutingModule {}
