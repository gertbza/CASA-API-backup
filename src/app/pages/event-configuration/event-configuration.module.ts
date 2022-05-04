import { QrDownloaderComponent } from './qr-downloader/qr-downloader.component';
import { ImageLibraryComponent } from './image-library/image-library.component';
import { UploadsComponent } from './uploads/uploads.component';
import { DescriptionComponent } from './description/description.component';
import { CpdComponent } from './cpd/cpd.component';
import { BasicInfoComponent } from './basic-info/basic-info.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { EventConfigurationPageRoutingModule } from './event-configuration-routing.module';

import { EventConfigurationPage } from './event-configuration.page';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { SignaturePadModule } from 'angular2-signaturepad';

@NgModule({
	imports: [
		CommonModule,
		FormsModule,
		IonicModule,
		EventConfigurationPageRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		SignaturePadModule,
	],
	declarations: [
		EventConfigurationPage,
		BasicInfoComponent,
		DescriptionComponent,
		UploadsComponent,
		ImageLibraryComponent,
		CpdComponent,
		QrDownloaderComponent,
	],
})
export class EventConfigurationPageModule {}
