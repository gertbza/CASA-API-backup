import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { HelpComponent } from '@components/help/help.component';
import { PopoverController } from '@ionic/angular';
import { GlobalsService } from '@services/globals.service';

@Injectable({
  providedIn: 'root',
})
export class HelpService {
  constructor(
    private popoverController: PopoverController,
    private httpClient: HttpClient,
    private globalsService: GlobalsService
  ) {}

  async getDataFromApi(index: number) {
    return await this.httpClient.get(this.globalsService.baseUrl + `/stat/help/${index}`).toPromise();
  }

  async getHelp(event, index: number) {
    let help: any = await this.getDataFromApi(index);

    const popover = await this.popoverController.create({
      component: HelpComponent,
      cssClass: 'popover-width-large',
      event: event,
      componentProps: { helpText: help.helpText.text },
      translucent: true,
    });
    return await popover.present();
  }
}
