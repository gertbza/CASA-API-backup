import { Injectable } from '@angular/core';
import { MapsAPILoader } from '@agm/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Geolocation } from '@capacitor/geolocation';

import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { BehaviorSubject } from 'rxjs';
import { PopupHelper } from '@utils/popup-helper';

@Injectable({
	providedIn: 'root',
})
export class LocationService {
	constructor(
		private httpClient: HttpClient,
		private globalsService: GlobalsService,
		private logger: LoggerService,
		private mapsAPILoader: MapsAPILoader,
		private popupHelper: PopupHelper
	) {}

	// location variables
	geocoder: any;
	dataLoaded: boolean = false;
	defaultLocation = { lat: -25.7479, long: 28.2293, address: '', zoom: 12, clientPostion: false };
	currentLocation = {
		lat: this.defaultLocation.lat,
		long: this.defaultLocation.long,
		address: '',
		zoom: 12,
		clientPostion: false,
	};

	// http settings
	url = this.globalsService.baseUrl;
	options = {
		headers: {
			'Content-Type': 'application/json',
			'x-access-token': this.globalsService.configData.tokenKey,
		},
	};

	async latlongToAddress(latlng) {
		return new Promise((resolve, reject) => {
			this.mapsAPILoader.load().then(() => {
				let geocoder = new google.maps.Geocoder();

				geocoder.geocode(
					{
						location: latlng,
					},
					function (results) {
						if (results[0]) {
							resolve(results[0].formatted_address);
						} else {
							// this.currentLocation.address = '';
						}
					}
				);
			});
		});
	}

	// this is used to get the current location of the user
	async getCurrentLocation() {
		if ('geolocation' in navigator) {
			await Geolocation.getCurrentPosition().then(
				(position) => {
					this.currentLocation.lat = Math.round(1000000 * position.coords.latitude) / 1000000;
					this.currentLocation.long = Math.round(1000000 * position.coords.longitude) / 1000000;
					this.currentLocation.clientPostion = true;
				},
				(error) => {
					this.popupHelper.showToast('Failed to get location', 'danger');
					this.currentLocation = this.defaultLocation;
				}
			);
			// get address from lat long
			let latlng = {
				lat: this.currentLocation.lat,
				lng: this.currentLocation.long,
			};
			let tempAddress: any = await this.latlongToAddress(latlng);
			this.currentLocation.address = tempAddress;
		} else {
			this.popupHelper.showToast('Failed to get location', 'danger');
			this.currentLocation = this.defaultLocation;
		}
	}

	// this can be used to get a lat and long from a provided address
	async addressToLatAndLong(address) {
		let lanAndLongTemp: any = {};
		if (!this.geocoder) this.geocoder = new google.maps.Geocoder();
		await this.geocoder.geocode(
			{
				address: address,
			},
			(results, status) => {
				if (status == google.maps.GeocoderStatus.OK) {
					lanAndLongTemp = {
						lat: results[0].geometry.location.lat(),
						long: results[0].geometry.location.lng(),
					};
				} else {
					alert('Sorry, this search produced no results.');
				}
			}
		);
		return lanAndLongTemp;
	}
}
