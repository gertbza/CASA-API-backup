import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { MemberRolesComponent } from './member-roles/member-roles.component';

import { MembersPage } from './members.page';

const routes: Routes = [
  {
    path: '',
    component: MembersPage
  },
  {
    path: 'member-roles',
    component: MemberRolesComponent
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes),SharedModule],
  exports: [RouterModule],
})
export class MembersPageRoutingModule {}
