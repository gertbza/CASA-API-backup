import { catchError } from 'rxjs/operators';
import { NGXLogger } from 'ngx-logger';
import { PopoverController, Platform } from '@ionic/angular';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Html5QrcodeSupportedFormats, Html5Qrcode } from 'html5-qrcode';
import { BarcodeScannerLivestreamComponent } from 'ngx-barcode-scanner';

// export interface scannerObj {
// 	code: string;
// 	type?: string;
// 	imageBase64?: string;
// 	matched?: boolean;
// }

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
	constructor(private popoverController: PopoverController, private logger: NGXLogger, private platform: Platform) {}

	scannedBarCodes: scannerObj[] = [new scannerObj()];

	// scanner
	html5QrCode: Html5Qrcode;

	selector = 'all'; // 'barCodeOnly' or 'all'
	mode = 'confirm'; // 'confirm' or 'return'
	numberOfScans = 'single'; // 'single' or 'multi'

	// for the Quagga library
	allowedFormatsSting = [
		'code_128',
		'code_39',
		'ean',
		'ean_8',
		'upc',
		'upc_e',
		'code_93',
		'codabar',
		'i2of5',
		'2of5',
		// 'ean_extended',
		// 'code_39_vin',
	];

	loadingScanner = true;
	error = false;
	maxVideoHeight = 100;
	ngOnInit() {}

	ionViewDidEnter() {
		if (this.selector === 'all') {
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

						qrbox: {
							width: divReaderElement.clientWidth * 0.75,
							height: divReaderElement.clientWidth * 0.75,
						}, // Optional, if you want bounded box UI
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
				});
		}

		if (this.selector === 'barCodeOnly') {
			this.maxVideoHeight = this.platform.height() / 5;
			this.barcodeScanner.start().catch((err) => {
				// Start failed, handle it.
				this.logger.log('Error occurred loading the scanner', err);
				// to show error message
				this.error = true;
			});
		}
	}

	// scan results
	onScanSuccess(decodedText: string, decodedResult: any) {
		// successfully found a 2d or 1d code
		let canvas = <HTMLCanvasElement>document.getElementById('qr-canvas');
		let image = canvas.toDataURL();

		this.processScannedBarcode(decodedText, decodedResult.result.format.formatName, image);
	}

	processScannedBarcode(barCode: string, barCodeType: string, barCodeImage: string = '') {
		if (this.numberOfScans === 'multi') {
			let index = this.scannedBarCodes.findIndex((Obj) => Obj.code === barCode);

			if (index === -1) {
				this.logger.log('New barcode added');
				if (this.mode === 'return')
					this.scannedBarCodes.push(new scannerObj(barCode, barCodeType, false, barCodeImage));
			} else {
				if (this.mode === 'confirm') {
					this.scannedBarCodes[index].matched = true;
				} else if (this.mode === 'return') {
					this.logger.log('Barcode already added');
				}
			}
		} else if (this.numberOfScans === 'single') {
			this.scannedBarCodes = [];
			this.scannedBarCodes[0] = new scannerObj(barCode, barCodeType, false, barCodeImage);

			this.closePopover();
		}
	}

	closePopover() {
		this.popoverController.dismiss(this.scannedBarCodes);
	}

	ionViewWillLeave() {
		if (this.barcodeScanner) {
			this.barcodeScanner.stop();
		}

		if (this.html5QrCode) {
			let scannerState = this.html5QrCode.getState();
			if (scannerState === 1 || scannerState === 2) {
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
