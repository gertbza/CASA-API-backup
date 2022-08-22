import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { GlobalsService } from '@services/globals.service';
import { PopoverController } from '@ionic/angular';

@Component({
	selector: 'app-tab-bar-popover',
	templateUrl: './tab-bar-popover.component.html',
	styleUrls: ['./tab-bar-popover.component.scss'],
})
export class TabBarPopoverComponent implements OnInit {
	@Input() popOverList: any = {};
	globals: GlobalsService;
	// public popOverList: any;
	public selected: boolean = false;
	constructor(private globService: GlobalsService, private router: Router, private popCtrl: PopoverController) {
		this.globals = this.globService;
	}

	ngOnInit() {}

	goTo(path) {
		//Check to see if path is full path or just the end
		if (path.includes('/app/tabs')) path = path.slice(9, path.length);

		this.router.navigate(['app/tabs/' + path]);
		this.popCtrl.dismiss();
	}
}
