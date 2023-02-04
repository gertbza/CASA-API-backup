import { map } from 'rxjs/operators';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { GooglePlacesSearchPopoverComponent } from './google-places-search-popover/google-places-search-popover.component';
import { IonInput, PopoverController } from '@ionic/angular';

@Component({
	selector: 'GooglePlacesSearchComponent',
	templateUrl: './google-places-search.component.html',
	styleUrls: ['./google-places-search.component.scss'],
})
export class GooglePlacesSearchComponent implements OnInit {
	@Input() addressType: string = 'geocode'; // 'establishment' / 'address' / 'geocode'
	@Input() valueInParentComponent: string;
	@Input() readOnly: boolean = false;
	@Input() forceGoogleSelection: boolean = true;

	@Output() setAddress: EventEmitter<google.maps.places.PlaceResult> = new EventEmitter();
	@Output() onValueInParentComponentChanged: EventEmitter<google.maps.places.PlaceResult> = new EventEmitter();

	@ViewChild('addressText') addressText: IonInput;

	lastSelectedAddress: google.maps.places.PlaceResult = {};
	placeSelected = false;
	firstLoad = true;

	// GoogleAutocomplete: google.maps.places.AutocompleteService;
	// predictionList: google.maps.places.AutocompletePrediction[] = [];

	constructor(private popoverController: PopoverController) {}

	ngOnInit() {
		// this.GoogleAutocomplete = new google.maps.places.AutocompleteService();
	}

	ngAfterViewInit() {
		this.getPlaceAutocomplete();
	}

	async getPlaceAutocomplete() {
		const autocomplete = new google.maps.places.Autocomplete(await this.addressText.getInputElement(), {
			componentRestrictions: { country: 'ZA' },
			types: [this.addressType], // 'establishment' / 'address' / 'geocode'
		});
		google.maps.event.addListener(autocomplete, 'place_changed', () => {
			const place = autocomplete.getPlace();
			this.lastSelectedAddress = place;
			this.placeSelected = true;
			this.loseFocus();
			this.invokeEvent(place);
		});
	}

	loseFocus() {
		if (this.forceGoogleSelection) {
			// store the input value if it's the first load
			if (this.firstLoad) {
				this.firstLoad = false;
				//Checked if parent pre-populated without extra click; either fill in from parent or GooglePlacesClick
				if (this.valueInParentComponent && !this.placeSelected) {
					this.lastSelectedAddress.formatted_address = this.valueInParentComponent;
				} else this.lastSelectedAddress.formatted_address = this.addressText.value as any;
			}

			// only emit address if a new place has been selected
			if (this.placeSelected) {
				this.setAddress.emit(this.lastSelectedAddress);
				this.placeSelected = false;
			}
			// emitted if there is no place selected
			else {
				if (this.addressText.value) {
					this.addressText.value = this.lastSelectedAddress.formatted_address;
				}
				// emit an empty string if the input is empty
				else {
					this.lastSelectedAddress.formatted_address = null;
					this.setAddress.emit({ formatted_address: '' });
				}
			}
		}
	}

	invokeEvent(place: google.maps.places.PlaceResult) {
		if (!this.forceGoogleSelection) {
			this.setAddress.emit(place);
		}
		this.onValueInParentComponentChanged.emit(place);
	}

	// // from https://medium.com/@alejandrolp1986/google-maps-places-y-autocomplete-en-tu-ionic-5-app-c34e314b2f5a
	// async getAddressList(ev) {
	// 	this.predictionList = (
	// 		await this.GoogleAutocomplete.getPlacePredictions({
	// 			input: ev.detail.value,
	// 			componentRestrictions: { country: 'ZA' },
	// 			types: [this.addressType],
	// 		})
	// 	).predictions;
	// }

	// //Popover Cart
	// async showAddressList() {
	// 	let popover = await this.popoverController.create({
	// 		component: GooglePlacesSearchPopoverComponent,
	// 		componentProps: {},
	// 		showBackdrop: false,
	// 		cssClass: 'popover-width-large',
	// 		backdropDismiss: false,
	// 		translucent: true,
	// 	});

	// 	popover.present();
	// 	await popover.onDidDismiss().then((data) => {});
	// }
}
