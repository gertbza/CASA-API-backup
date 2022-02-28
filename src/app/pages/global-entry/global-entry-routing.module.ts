import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { GlobalEntryPage } from './global-entry.page';

const routes: Routes = [
  {
    path: '',
    component: GlobalEntryPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GlobalEntryPageRoutingModule {}
