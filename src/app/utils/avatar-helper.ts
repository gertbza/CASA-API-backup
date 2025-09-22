import { PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ApiService } from '@services/api.service';

@Injectable({
	providedIn: 'root',
})
export class AvatarHelper {
	constructor(
		private popoverController: PopoverController,
		private apiService: ApiService
	) {}

	async onAvatar(userIndex: number) {
		let userBio: any = await this.apiService.getBio(userIndex);

		const popover = await this.popoverController.create({
			component: UserBioComponent,
			componentProps: { user: userBio, buttons: { message: true, call: false, book: false } },
			cssClass: 'popover-width-large',
			translucent: true,
		});

		await popover.present();
		let data = await popover.onDidDismiss();
		if (data?.data?.reloadPage) {
			return true;
		}
		return false;
	}
}
