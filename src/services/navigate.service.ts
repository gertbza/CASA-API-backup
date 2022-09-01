import { LaunchNavigator } from '@ionic-native/launch-navigator/ngx';

import { Platform } from '@ionic/angular';
import { PopupHelper } from '@utils/popup-helper';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';
import { Injectable } from '@angular/core';
import { LoggerService } from '@services/logger.service';

@Injectable({
	providedIn: 'root',
})
export class NavigateService {
	constructor(
		private logger: LoggerService,
		private _api: ApiGatewayService,
		private popupHelper: PopupHelper,
		private platform: Platform,
		private launchNavigator: LaunchNavigator
	) {}

	async navigate(address) {

        if (!address) {

            address = '';

        }



        if (this.platform.is('ios')) {

            window.open('http://maps.apple.com/?address=' + address, '_system');

        } else {

            window.open('https://www.google.com/maps/search/?api=1&query=' + address, '_system');

        }

    }
}
