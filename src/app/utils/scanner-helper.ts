import { Injectable } from '@angular/core';
import { CodeScannerComponent, scannerObj, scanResultType } from '@components/code-scanner/code-scanner.component';
import { PopoverController } from '@ionic/angular';

@Injectable({
	providedIn: 'root',
})
export class ScannerHelper {
	constructor(private popoverController: PopoverController) {}

	async scanBarcodeUsingCameraForAttendance(eventId): Promise<scanResultType> {
		const popover = await this.popoverController.create({
			component: CodeScannerComponent,
			cssClass: 'popover-width-large-with-transform',
			// event: event,
			backdropDismiss: false,
			translucent: true,
			animated: false,
			componentProps: {
				eventId: eventId,
			},
		});
		await popover.present();

		let result = await popover.onDidDismiss();
		let scanSuccess: scanResultType = {
			success: result.data.success,
		};

		return scanSuccess;
	}
}
