import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

@Component({
	selector: 'app-popover-modal-toolbar',
	templateUrl: './popover-modal-toolbar.component.html',
	styleUrls: ['./popover-modal-toolbar.component.scss'],
})
export class PopoverModalToolbarComponent implements OnInit {
	@Input() headerTitle: string = '';
	@Input() disableButton: boolean = false;

	@Output() closeButton: EventEmitter<any> = new EventEmitter();

	constructor() {}

	ngOnInit() {}
}
