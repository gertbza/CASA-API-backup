import { SendMessageComponent } from '@components/send-message/send-message.component';
import { PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class MessagesHelper {
	constructor(private popoverController: PopoverController) {}

	async newMessage(replyToUserId?: number) {
		const popover = await this.popoverController.create({
			component: SendMessageComponent,
			componentProps: { replyToUserId },
			cssClass: 'popover-width-large',
			translucent: true,
			backdropDismiss: false,
		});

		await popover.present().then((data) => {});

		let data = await popover.onDidDismiss();
		return data.data;
	}
}
