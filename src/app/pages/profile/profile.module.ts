import { UserManagementComponent } from './user-management/user-management.component';
import { MbrProfileComponent } from './mbr-profile/mbr-profile.component';
import { UserPersonalProfileComponent } from './user-personal-profile/user-personal-profile.component';
import { UserProfileComponent } from './user-profile/user-profile.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProfilePageRoutingModule } from './profile-routing.module';

import { ProfilePage } from './profile.page';
import { SharedModule } from '@shared/SharedModules/shared.module';

import { SuperTabsModule } from '@ionic-super-tabs/angular';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		IonicModule,
		SuperTabsModule,
		ProfilePageRoutingModule,
		SharedModule,
	],
	declarations: [
		ProfilePage,
		UserProfileComponent,
		UserPersonalProfileComponent,
		MbrProfileComponent,
		UserManagementComponent,
	],
})
export class ProfilePageModule {}
