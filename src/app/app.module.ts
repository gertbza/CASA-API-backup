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

import { LoggerModule, NgxLoggerLevel } from 'ngx-logger';

import { Camera, CameraOptions } from '@ionic-native/camera/ngx';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AgmCoreModule } from '@agm/core';
import { SuperTabsModule } from '@ionic-super-tabs/angular';
import { Geolocation } from '@ionic-native/geolocation/ngx';
import { NativeGeocoder } from '@ionic-native/native-geocoder/ngx';
import { Device } from '@ionic-native/device/ngx';
import { DecimalPipe } from '@angular/common';

import { provideFirebaseApp, initializeApp } from '@angular/fire/app';
import { getMessaging, provideMessaging } from '@angular/fire/messaging';
import { OnlineStatusService } from 'ngx-online-status'; 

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
		// SuperTabsModule.forRoot(),
		IonicStorageModule.forRoot(),
		HttpClientModule, 

		FilterModalPageModule,
		LoggerModule.forRoot({
			serverLoggingUrl: `${environment.apiUrl}`,
			level: environment.logLevel,
			serverLogLevel: environment.serverLogLevel,
			disableConsoleLogging: false,
			enableSourceMaps: false, //This flag  gave errors when set to true. the source mapping file (main.js.map) isn't made when compiling so it throws errors saying file is missing
		}),
		AgmCoreModule.forRoot({
			apiKey: 'AIzaSyAljeRYn74ohN2X7IVgLeT7WC4ZIe07VS4', // GoogleMaps/Geolocation ApiKey
			libraries: ['places', 'geometry'],
		}),
		ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
		provideFirebaseApp(() => initializeApp(environment.firebaseConfig)),
		provideMessaging(() => getMessaging()),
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
		OnlineStatusService
	],
	bootstrap: [AppComponent],
})
export class AppModule {}
