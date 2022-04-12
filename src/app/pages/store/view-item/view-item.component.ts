import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { shopListType } from '@services/store.service';

@Component({
	selector: 'app-view-item',
	templateUrl: './view-item.component.html',
	styleUrls: ['./view-item.component.scss'],
})
export class ViewItemComponent implements OnInit {
	passedProductData: shopListType = null;
	dataReady: boolean = false;
	constructor(private location: Location) {}

	ngOnInit() {}

	ionViewWillEnter() {
		this.passedProductData = (<any>this.location.getState()).productDetails;
		console.log(this.location.getState());
		this.dataReady = true;
	}
}
