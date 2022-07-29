import { imageObj } from './../components/image-display/image-display.component';
import { Injectable } from '@angular/core';
import { CodeScannerComponent, scannerObj } from '@components/code-scanner/code-scanner.component';
import { PopoverController } from '@ionic/angular';
@Injectable({
	providedIn: 'root',
})

// interface scanResultType {
// 	success?: boolean;
// 	type?: string;
// }
export class ScannerHelper {
	constructor(private popoverController: PopoverController) {}

	// selector is for the library the scanner uses, mode is for scanning barcode and returning or to scan a barcode and check it on a list, numberOfScans is for scanning a single barcode or multiple
	// e.g. this.scannerHelper.scanBarcodeUsingCameraForAttendance(1, false);
	async scanBarcodeUsingCameraForAttendance(eventId): Promise<any> {
		let scanSuccess : any ={
			success: false,
			type: ""
		} 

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

		await popover.onDidDismiss().then((data) => {
			scanSuccess = {
				success: data.data.success,
				type: data.data.type
			};
		});

		return scanSuccess;
	}
}
