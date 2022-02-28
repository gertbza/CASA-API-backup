import { Component, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-get-pin',
  templateUrl: './get-pin.component.html',
  styleUrls: ['./get-pin.component.scss'],
})
export class GetPinComponent implements OnInit {

  constructor(
    private popoverController: PopoverController,
  ) { }

  ngOnInit() {}

  onCodeChanged(code: string) {
  }

 
  // this called only if user entered full code
  async onCodeCompleted(code: string) {
    await this.popoverController.dismiss({ code });
  }

}
