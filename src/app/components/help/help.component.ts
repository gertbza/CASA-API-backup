import { Component, Input, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';
@Component({
  selector: 'app-help',
  templateUrl: './help.component.html',
  styleUrls: ['./help.component.scss'],
})
export class HelpComponent implements OnInit {

  @Input() helpText: string;

	constructor(private popoverController: PopoverController) {}
  ngOnInit() {
  }

  async closeModalDoNothing() {
		this.popoverController.dismiss(null);
	}

}
