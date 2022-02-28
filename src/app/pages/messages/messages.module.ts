import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { MessagesPageRoutingModule } from './messages-routing.module';

import { MessagesPage } from './messages.page';
import { SharedModule } from '@shared/SharedModules/shared.module';

import { ContactsComponentComponent } from './contacts-component/contacts-component.component';
import { MessagesComponentComponent } from './messages-component/messages-component.component';

@NgModule({
	imports: [CommonModule, 
			  FormsModule, 
			  IonicModule, 
			  SharedModule, 
			  MessagesPageRoutingModule],

	declarations: [MessagesPage,
				   ContactsComponentComponent, 
				   MessagesComponentComponent],
})
export class MessagesPageModule {}
