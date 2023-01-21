import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { ServiceWorkerModule } from '@angular/service-worker';
import { environment } from '../environments/environment';

import { IonicStorageModule } from '@ionic/storage-angular';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { HttpErrorInterceptor } from '../services/http-error.interceptor';
import { FilterModalPageModule } from './modals/filter-modal/filter-modal.module';
import { LaunchNavigator, LaunchNavigatorOptions } from '@ionic-native/launch-navigator/ngx';
import { File } from '@ionic-native/file/ngx';
import { FileTransfer } from '@ionic-native/file-transfer/ngx';
import { SharedModule } from '@shared/SharedModules/shared.module';
import { SocialSharing } from '@ionic-native/social-sharing/ngx';

import { Camera, CameraOptions } from '@ionic-native/camera/ngx';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { SuperTabsModule } from '@ionic-super-tabs/angular';
import { Geolocation } from '@ionic-native/geolocation/ngx';
import { NativeGeocoder } from '@ionic-native/native-geocoder/ngx';
import { Device } from '@ionic-native/device/ngx';
import { DecimalPipe } from '@angular/common';

import { OnlineStatusService } from 'ngx-online-status';
import { GoogleMapsModule } from '@angular/google-maps';
import { NgxIntlTelInputModule } from 'ngx-intl-tel-input';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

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
		FilterModalPageModule,
		GoogleMapsModule,
		ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
		NgxIntlTelInputModule,
		BrowserAnimationsModule
	],
	providers: [
		StatusBar,
		SplashScreen,
		LaunchNavigator,
		NativeGeocoder,
		Geolocation,
		SocialSharing,
		Camera,
		Device,
		DecimalPipe,
		{ provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
		{ provide: HTTP_INTERCEPTORS, useClass: HttpErrorInterceptor, multi: true },
		File,
		FileTransfer,
		OnlineStatusService,
	],
	bootstrap: [AppComponent],
})
export class AppModule {}
