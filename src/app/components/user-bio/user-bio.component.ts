import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { UserBio } from '@models/user-bio.model';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { NavigateService } from '@services/navigate.service';
import { SendMessageComponent } from '@components/send-message/send-message.component';
import { AuthGuard } from '@guards/auth.guard';

@Component({
	selector: 'app-user-bio',
	templateUrl: './user-bio.component.html',
	styleUrls: ['./user-bio.component.scss'],
})
export class UserBioComponent implements OnInit {
	@Input() user: any;
	@Input() buttons?: {
		message: boolean;
		call: boolean;
		book: boolean;
	};

	constructor(
		private router: Router,
		private popoverController: PopoverController,
		public navigateService: NavigateService,
		private logger: LoggerService,
		private globalsService: GlobalsService,
		public authGuard: AuthGuard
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
		let selectedUsers = [];
		selectedUsers.push(userId);
		this.logger.info('The passed in id', userId);
		this.logger.info('The default user info', this.user.id, this.user.fname);
		const popover = await this.popoverController.create({
			component: SendMessageComponent,
			translucent: true,
			animated: false,
			componentProps: {
				toUser: userId,
				// selectedUsers: selectedUsers
			},
			cssClass: 'popover-width-large',
		});
		await popover.present();
		let data = await popover.onDidDismiss();
		if (data?.data?.autoDismiss) {
			this.closeModalRefreshPage();
		}
	}

	async navigate() {}

	closeModalDoNothing() {
		this.popoverController.dismiss(null);
	}
	closeModalRefreshPage() {
		this.popoverController.dismiss({ reloadPage: true });
	}
}
