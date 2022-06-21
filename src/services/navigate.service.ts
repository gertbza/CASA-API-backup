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
		let res = await this._api.geoCodeAddress(address).toPromise();

		this.logger.debug('Contract details - navigate - res', res);

		if (
			res.status == 'ZERO_RESULTS' ||
			res.results.length == 0 ||
			!res.results[0].formatted_address.includes('South Africa')
		) {
			this.popupHelper.showAlert(
				'Invalid address',
				'The location address seems to be invalid, contact your system administrator'
			);
			return;
		}

		let destination = await [res.results[0].geometry.location.lat, res.results[0].geometry.location.lng];

		if (this.platform.is('capacitor') || this.platform.is('cordova')) {
			this.launchNavigator.navigate(destination).then(
				(success) => console.log('Launched navigator'),
				(error) => this.popupHelper.showError(error)
			);
		} else {
			window.open('http://google.co.za/maps/place/' + destination[0] + ',' + destination[1], '_system');
		}
	}
}
