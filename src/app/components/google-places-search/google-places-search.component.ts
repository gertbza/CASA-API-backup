import { map } from 'rxjs/operators';
import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';

declare var google: any;

@Component({
	selector: 'GooglePlacesSearchComponent',
	templateUrl: './google-places-search.component.html',
	styleUrls: ['./google-places-search.component.scss'],
})
export class GooglePlacesSearchComponent implements OnInit {
	@Input() adressType: string = 'geocode';
	@Input() valueInParentComponent: string;
	@Input() readOnly: boolean;
	@Input() forceGoogleSelection: boolean = false;

	@Output() setAddress: EventEmitter<any> = new EventEmitter();
	@Output() onValueInParentComponentChanged = new EventEmitter<any>();
	// @Output() loseFocus = new EventEmitter<any>();

	@ViewChild('addresstext') addresstext: ElementRef;

	lastSelectedAddress: any = {};
	placeSelected = false;
	firstLoad = true;

	constructor() {}

	ngOnInit() {}

	ngAfterViewInit() {
		this.getPlaceAutocomplete();
	}

	private getPlaceAutocomplete() {
		const autocomplete = new google.maps.places.Autocomplete(this.addresstext.nativeElement, {
			componentRestrictions: { country: 'ZA' },
			types: [this.adressType], // 'establishment' / 'address' / 'geocode'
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
				this.lastSelectedAddress.formatted_address = this.addresstext.nativeElement.value;
			}
			// only emit address if a new place has been selected
			if (this.placeSelected) {
				this.setAddress.emit(this.lastSelectedAddress);
				this.placeSelected = false;
			} else {
				this.addresstext.nativeElement.value = this.lastSelectedAddress.formatted_address;
			}
		}
	}

	invokeEvent(place: Object) {
		if (!this.forceGoogleSelection) {
			this.setAddress.emit(place);
		}
		this.onValueInParentComponentChanged.emit(place);
	}
}
