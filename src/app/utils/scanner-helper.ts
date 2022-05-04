import { imageObj } from './../components/image-display/image-display.component';
import { Injectable } from '@angular/core';
import { CodeScannerComponent, scannerObj } from '@components/code-scanner/code-scanner.component';
import { PopoverController } from '@ionic/angular';

@Injectable({
	providedIn: 'root',
})
export class ScannerHelper {
	constructor(private popoverController: PopoverController) {}

	// selector is for the library the scanner uses, mode is for scanning barcode and returning or to scan a barcode and check it on a list, numberOfScans is for scanning a single barcode or multiple
	// e.g. this.scannerHelper.scanBarcodeUsingCameraForAttendance(1, false);
	async scanBarcodeUsingCameraForAttendance(attendanceId: number, firstScan: boolean): Promise<boolean> {
		let scanSuccess: boolean = false;

		const popover = await this.popoverController.create({
			component: CodeScannerComponent,
			cssClass: 'popover-width-large-with-transform',
			// event: event,
			backdropDismiss: false,
			translucent: true,
			animated: false,
			componentProps: {
				attendanceId: attendanceId,
				firstScan: firstScan,
			},
		});
		await popover.present();

		await popover.onDidDismiss().then((data) => {
			scanSuccess = data.data;
		});

		return scanSuccess;
	}
}
