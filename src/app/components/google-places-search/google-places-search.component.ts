import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';

declare var google: any;

@Component({
	selector: 'GooglePlacesSearchComponent',
	templateUrl: './google-places-search.component.html',
	styleUrls: ['./google-places-search.component.scss'],
})
export class GooglePlacesSearchComponent implements OnInit {
	@Input() adressType: string;
	@Input() valueInParentComponent: string;
	@Input() readOnly: boolean;

	@Output() setAddress: EventEmitter<any> = new EventEmitter();
	@Output() onValueInParentComponentChanged = new EventEmitter<any>();

	@ViewChild('addresstext') addresstext: any;

	autocompleteInput: string;
	queryWait: boolean;

	constructor() {}

	ngOnInit() {}
	// onChange(ev) {
	// 	this.onValueInParentComponentChanged.emit(this.valueInParentComponent);
	// }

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
			this.invokeEvent(place);
		});
	}

	invokeEvent(place: Object) {
		this.setAddress.emit(place);
		this.onValueInParentComponentChanged.emit(place);
	}
}
