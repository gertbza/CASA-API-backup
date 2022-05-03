import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MembersPageRoutingModule } from './members-routing.module';

import { MembersPage } from './members.page';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { MemberRolesComponent } from './member-roles/member-roles.component';
import { AddMemberComponent } from './add-member/add-member.component';

@NgModule({
	imports: [CommonModule, FormsModule, IonicModule, SharedModule, MembersPageRoutingModule,ReactiveFormsModule],
	declarations: [MembersPage,MemberRolesComponent,AddMemberComponent],
})
export class MembersPageModule {}
