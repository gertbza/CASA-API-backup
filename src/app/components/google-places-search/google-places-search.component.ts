import { map } from 'rxjs/operators';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';

@Component({
	selector: 'GooglePlacesSearchComponent',
	templateUrl: './google-places-search.component.html',
	styleUrls: ['./google-places-search.component.scss'],
})
export class GooglePlacesSearchComponent implements OnInit {
	@Input() addressType: string = 'geocode'; // 'establishment' / 'address' / 'geocode'
	@Input() valueInParentComponent: string;
	@Input() readOnly: boolean;
	@Input() forceGoogleSelection: boolean = false;

	@Output() setAddress: EventEmitter<any> = new EventEmitter();
	@Output() onValueInParentComponentChanged = new EventEmitter<any>();

	@ViewChild('addressText') addressText: ElementRef;

	lastSelectedAddress: any = {};
	placeSelected = false;
	firstLoad = true;

	GoogleAutocomplete: google.maps.places.AutocompleteService;
	predictionList: google.maps.places.AutocompletePrediction[] = [];

	constructor() {}

	ngOnInit() {
		this.GoogleAutocomplete = new google.maps.places.AutocompleteService();
	}

	ngAfterViewInit() {
		this.getPlaceAutocomplete();
	}

	private getPlaceAutocomplete() {
		const autocomplete = new google.maps.places.Autocomplete(this.addressText.nativeElement, {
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
				} else this.lastSelectedAddress.formatted_address = this.addressText.nativeElement.value;
			}

			// only emit address if a new place has been selected
			if (this.placeSelected) {
				this.setAddress.emit(this.lastSelectedAddress);
				this.placeSelected = false;
			}
			// emitted if there is no place selected
			else {
				if (this.addressText.nativeElement.value) {
					this.addressText.nativeElement.value = this.lastSelectedAddress.formatted_address;
				}
				// emit an empty string if the input is empty
				else {
					this.lastSelectedAddress.formatted_address = null;
					this.setAddress.emit({ formatted_address: '' });
				}
			}
		}
	}

	invokeEvent(place: Object) {
		if (!this.forceGoogleSelection) {
			this.setAddress.emit(place);
		}
		this.onValueInParentComponentChanged.emit(place);
	}

	async getAddressList(ev) {
		this.predictionList = (
			await this.GoogleAutocomplete.getPlacePredictions({
				input: ev.detail.value,
				componentRestrictions: { country: 'ZA' },
				types: [this.addressType],
			})
		).predictions;
	}
}
