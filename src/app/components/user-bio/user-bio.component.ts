import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { UserBio } from '@models/user-bio.model';
import { GlobalsService } from '@services/globals.service';
import { NGXLogger } from 'ngx-logger';
import { NavigateService } from '@services/navigate.service';

@Component({
  selector: 'app-user-bio',
  templateUrl: './user-bio.component.html',
  styleUrls: ['./user-bio.component.scss'],
})
export class UserBioComponent implements OnInit {
  @Input() user: UserBio;
  @Input() buttons?: {
    message: boolean;
    call: boolean;
    book: boolean;
  };

  constructor(
    private router: Router,
    private popoverController: PopoverController,
    public navigateService: NavigateService,
    private logger: NGXLogger,
    private globalsService: GlobalsService
  ) {}

  ngOnInit() {
    this.logger.debug('user-bio.component ', this.user);

    if (this.user.id === this.globalsService.configData.userId) {
      this.buttons = {
        message: false,
        call: false,
        book: false,
      };
    }
  }

  async sendMessage(userId: number) {
    this.popoverController.dismiss();
  }

  async navigate() {}

  closeModalDoNothing() {
    this.popoverController.dismiss(null);
  }
}
