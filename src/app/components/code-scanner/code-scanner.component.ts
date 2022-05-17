import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { GlobalsService } from '@services/globals.service';
import { NGXLogger } from 'ngx-logger';
import { PopoverController, Platform } from '@ionic/angular';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Html5QrcodeSupportedFormats, Html5Qrcode } from 'html5-qrcode';
import { BarcodeScannerLivestreamComponent } from 'ngx-barcode-scanner';

export class scannerObj {
	code: string;
	type?: string;
	matched: boolean;
	imageBase64?: string;

	constructor(code: string = null, type: string = null, matched: boolean = false, image: string = '') {
		this.code = code;
		this.type = type;
		this.matched = matched;
		this.imageBase64 = image;
	}
}

@Component({
	selector: 'app-code-scanner',
	templateUrl: './code-scanner.component.html',
	styleUrls: ['./code-scanner.component.scss'],
})
export class CodeScannerComponent implements OnInit {
	@ViewChild('qr-canvas') hiddenCanvas: ElementRef;
	@ViewChild(BarcodeScannerLivestreamComponent) barcodeScanner: BarcodeScannerLivestreamComponent;
	constructor(
		private popoverController: PopoverController,
		private logger: NGXLogger,
		private platform: Platform,
		public globalsService: GlobalsService,
		private pictureSketchHelper: PictureSketchHelper
	) {}

	attendanceId: number;
	firstScan: boolean;
	scannedBarCodes: scannerObj[] = [new scannerObj()];
	scannedQRCode: string = '';

	// scanner
	html5QrCode: Html5Qrcode;

	verified: boolean = false;
	loadingScanner: boolean = true;
	error: boolean = false;

	ngOnInit() {}

	ionViewDidEnter() {
		this.html5QrCode = new Html5Qrcode(/* element id */ 'reader', {
			formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
			verbose: false,
		});

		let divReaderElement = <HTMLElement>document.getElementById('reader');
		// start the scanner
		this.html5QrCode
			.start(
				{ facingMode: 'environment' },
				{
					fps: 30, // Optional, frame per seconds for qr code scanning
					aspectRatio: 1,
					// // Optional, if you want bounded box UI
					// 					qrbox: {
					// 						width: divReaderElement.clientWidth * 0.75,
					// 						height: divReaderElement.clientWidth * 0.75,
					// 					},
				},
				this.onScanSuccess.bind(this),
				(onFail) => {}
			)
			.then((results) => {
				// ends the loading screen
				this.loadingScanner = false;
			})
			.catch((err) => {
				// Start failed, handle it.
				this.logger.log('Error occurred loading the scanner', err);

				// to show error message
				this.error = true;

				// check if camera permissions is an issue
				this.pictureSketchHelper.checkForCameraPermissions();
			});
	}

	// scan results
	onScanSuccess(decodedText: string, decodedResult: any) {
		this.scannedQRCode = decodedText;

		// Add API code here to upload verification/barcode results
		this.verified = true;

		// copy the scanned barcode from the canvas
		// let canvas = <HTMLCanvasElement>document.getElementById('qr-canvas');
		// let image = canvas.toDataURL();
	}

	closePopover() {
		this.popoverController.dismiss(this.scannedBarCodes);
	}

	ionViewWillLeave() {
		if (this.html5QrCode) {
			let scannerState = this.html5QrCode.getState();
			if (scannerState === 2 || scannerState === 3) {
				this.html5QrCode
					.stop()
					.then((ignore) => {
						// QR Code scanning is stopped.
					})
					.catch((err) => {
						// Stop failed, handle it.
					});
			}
		}
	}
}
