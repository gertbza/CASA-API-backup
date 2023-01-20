import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'app-loading-component',
	templateUrl: './loading-component.component.html',
	styleUrls: ['./loading-component.component.scss'],
})
export class LoadingComponentComponent implements OnInit {
	@Input() enableLoadingSpinner: boolean = false;
	@Input() noData: boolean = false;
	@Input() error: boolean = false;
	@Input() customNoDataMessage: string = '';

	constructor() {}

	ngOnInit() {}
}
