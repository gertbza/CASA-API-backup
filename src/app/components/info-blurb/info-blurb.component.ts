import { Component, Input, OnInit } from '@angular/core';

@Component({
	selector: 'app-info-blurb',
	templateUrl: './info-blurb.component.html',
	styleUrls: ['./info-blurb.component.scss'],
})
export class InfoBlurbComponent implements OnInit {
	@Input() text: string = '';

	constructor() {}

	ngOnInit() {}
}
