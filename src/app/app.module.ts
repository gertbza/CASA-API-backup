import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { ServiceWorkerModule } from '@angular/service-worker';
import { environment } from '../environments/environment';
import { IonicStorageModule } from '@ionic/storage-angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpErrorInterceptor } from '../services/http-error.interceptor';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SuperTabsModule } from '@ionic-super-tabs/angular';
import { DecimalPipe } from '@angular/common';
import { GoogleMapsModule } from '@angular/google-maps';
// import { OnlineStatusModule } from 'ngx-online-status';
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CanDeactivateGuard } from '@guards/canDeactivate.guard';

@NgModule({
	declarations: [AppComponent],
	// entryComponents: [],
	imports: [
		BrowserModule,
		FormsModule,
		ReactiveFormsModule,
		IonicModule.forRoot(),
		AppRoutingModule,
		SharedModule,
		SuperTabsModule.forRoot(),
		IonicStorageModule.forRoot(),
		HttpClientModule,
		GoogleMapsModule,
		// OnlineStatusModule,
		ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
		NgxIntlTelInputModule,
		BrowserAnimationsModule,
	],
	providers: [
		Geolocation,
		DecimalPipe,
		CanDeactivateGuard,
		{ provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
		{ provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },
	],
	bootstrap: [AppComponent],
})
export class AppModule {}
