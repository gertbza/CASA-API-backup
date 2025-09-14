import { Component, OnInit, Input, ViewChild, TemplateRef } from '@angular/core';

@Component({
	selector: 'app-tab',
	templateUrl: './tab.component.html',
	styleUrls: ['./tab.component.scss'],
})
export class TabComponent implements OnInit {
	@Input() title: string | undefined;
	@Input() authIndex: string | string[] | undefined;
	@ViewChild(TemplateRef) content: TemplateRef<any> | undefined;

	constructor() {}

	ngOnInit() {}
}
