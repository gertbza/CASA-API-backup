import { Component, OnInit, Input } from '@angular/core';

@Component({
	selector: 'app-date-time-bar',
	templateUrl: './date-time-bar.component.html',
	styleUrls: ['./date-time-bar.component.scss'],
})
export class DateTimeBarComponent implements OnInit {
	@Input() dateAndTime: string = new Date(Date()).toISOString();

	constructor() {}

	ngOnInit() {}
}
