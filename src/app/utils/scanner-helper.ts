import { imageObj } from './../components/image-display/image-display.component';
import { Injectable } from '@angular/core';
import { CodeScannerComponent, scannerObj } from '@components/code-scanner/code-scanner.component';
import { PopoverController } from '@ionic/angular';

type scannerSelectorType = 'all' | 'barCodeOnly';
type modeType = 'confirm' | 'return';
type numberOfScansType = 'single' | 'multi';

@Injectable({
	providedIn: 'root',
})
export class ScannerHelper {
	constructor(private popoverController: PopoverController) {}

	// selector is for the library the scanner uses, mode is for scanning barcode and returning or to scan a barcode and check it on a list, numberOfScans is for scanning a single barcode or multiple
	async scanBarcodeUsingCamera(
		scannerSelector: scannerSelectorType = 'all',
		mode: modeType,
		numberOfScans: numberOfScansType,
		barCodes: scannerObj[] = [new scannerObj()]
	): Promise<scannerObj[]> {
		let scannedCode: scannerObj[] = [];

		const popover = await this.popoverController.create({
			component: CodeScannerComponent,
			cssClass: 'scanner-popover-class',
			// event: event,
			backdropDismiss: false,
			translucent: true,
			animated: false,
			componentProps: {
				selector: scannerSelector,
				mode: mode,
				numberOfScans: numberOfScans,
				scannedBarCodes: barCodes,
			},
		});
		await popover.present();

		await popover.onDidDismiss().then((data) => {
			scannedCode = data.data;
		});

		return scannedCode;
	}
}
