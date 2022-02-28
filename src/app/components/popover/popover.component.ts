import { Component, OnInit, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
	selector: 'app-popover',
	templateUrl: './popover.component.html',
	styleUrls: ['./popover.component.scss'],
})
export class PopoverComponent implements OnInit {
	@Input() message?: string = null;

	@Input() buttons?: {
		cancel: boolean;
		confirm: boolean;
	};

	//*notes  price should be in product object retreived from API
	//TODO: Dynamify the maintain cart thingy; add option to increase qty in cart self
	public totalCartValue: number = 0;
	constructor(private popCtrl: PopoverController) {}

	ngOnInit() {}

	ionViewWillEnter() {}

	closePopover(sendData?) {
		this.popCtrl.dismiss(sendData);
	}
}
