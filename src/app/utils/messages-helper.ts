import { SendMessageComponent } from '@components/send-message/send-message.component';
import { PopoverController } from '@ionic/angular';
import { MessagesService } from '@services/messages.service';
import { Injectable } from '@angular/core';

@Injectable({
	providedIn: 'root',
})
export class MessagesHelper {
	constructor(private messagesService: MessagesService, private popoverController: PopoverController) {}

	async newMessage(toUser?: number, limitToSpecifiedUser?: boolean, ticketId?: number) {
		const popover = await this.popoverController.create({
			component: SendMessageComponent,
			componentProps: {
				toUser: toUser,
				limitToSpecifiedUser: limitToSpecifiedUser,
				ticketId: ticketId,
			},
			cssClass: 'popover-width-large',
			translucent: true,
			backdropDismiss: false,
		});

		await popover.present().then((data) => {});

		await popover.onDidDismiss().then(async (data) => {
			if (data.data) {
				await this.messagesService.getMessages(true);
			}
		});
	}
}
