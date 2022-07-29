import { EventService } from './../../../services/event.service';
import { PopupHelper } from './../../utils/popup-helper';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { PopoverController } from '@ionic/angular';
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Html5QrcodeSupportedFormats, Html5Qrcode } from 'html5-qrcode';
import { BarcodeScannerLivestreamComponent } from 'ngx-barcode-scanner';

type selectorType = 'SIGN IN' | 'SIGN OUT';

interface scannerSuccessDecodedType {
	decodedText: string;
	result: {
		text: string;
		format: {
			format: number;
			formatName: string;
		};
	};
}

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
		private logger: LoggerService,
		public globalsService: GlobalsService,
		private pictureSketchHelper: PictureSketchHelper,
		private popupHelper: PopupHelper,
		private eventService: EventService,
		public _cdr: ChangeDetectorRef
	) {}

	eventId: number = null;

	checkingQRCode: boolean = false;
	lastScannedQRCode: string = '';
	manualCode: string = '';
	manualSelect: selectorType = null;

	// scanner
	html5QrCode: Html5Qrcode;

	verified: boolean = false;
	loadingScanner: boolean = true;
	error: boolean = false;

	ngOnInit() {}

	ionViewDidEnter() {
		this.html5QrCode = new Html5Qrcode('reader', {
			formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
			verbose: false,
		});

		// start the scanner
		this.html5QrCode
			.start(
				{ facingMode: 'environment' },
				{
					fps: 30, // Optional, frame per seconds for qr code scanning
					aspectRatio: 1,
					qrbox: this.qrboxFunction, // Optional, if you want bounded box UI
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

	// Square QR box with edge size = 70% of the smaller edge of the viewfinder.
	qrboxFunction(viewfinderWidth, viewfinderHeight) {
		let minEdgePercentage = 0.7; // 70%
		let minEdgeSize = Math.min(viewfinderWidth, viewfinderHeight);
		let qrboxSize = Math.floor(minEdgeSize * minEdgePercentage);
		return {
			width: qrboxSize,
			height: qrboxSize,
		};
	}

	// scan results
	async onScanSuccess(decodedText: string, decodedResult: scannerSuccessDecodedType) {
		this.logger.log('scan is good')
		this.checkingQRCode = true;

		if (decodedText !== this.lastScannedQRCode) {
			this.lastScannedQRCode = decodedText;

			try {
				// decode JSON object
				let tempObj = JSON.parse(decodedText);

				// confirm the variable are available
				if (tempObj.eventStartOrEnd && tempObj.eventId && tempObj.meetingId) {
					if (tempObj.eventId === this.eventId) {
						this.logger.log('success', tempObj.eventStartOrEnd, tempObj.eventId, tempObj.meetingId)
						// validate event information
						if (await this.validateMeetingIdAndUser(tempObj.meetingId, tempObj.eventStartOrEnd)) {
							this.verified = true;
							// close if the event information is valid
							this.closePopover(true, tempObj.eventStartOrEnd);
						}
					} else {
						this.logger.log('failed incorrect qr');
						this.popupHelper.showToast('Incorrect event QR Code', 'danger');
					}
				} else {
					this.logger.log('failed to validate', tempObj.eventStartOrEnd, tempObj.eventId, tempObj.meetingId);

					this.popupHelper.showToast('Failed to validate the QR code.', 'danger');
				}
			} catch (error) {
				this.logger.log('failed exception error');

				this.popupHelper.showToast('Failed to decode QR Code Please try again.', 'danger');
			}

			// Add API code here to upload verification/barcode results
		}
		this.checkingQRCode = false;
	}

	closePopover(success: boolean = false, scanType: string="") {
		this.popoverController.dismiss({
			success: success,
			type: scanType
		});
	}

	async validateMeetingIdAndUser(meetingId: string, type: selectorType) {
		let event = await this.eventService.getEventDetails(this.eventId);
		if (event.currentUserRegistered) {
			if (type === 'SIGN IN') {
				if (event.meetingIdSignIn === meetingId) return true;
				else {
					this.popupHelper.showToast('Incorrect QR code for event', 'danger');
					return false;
				}
			} else {
				if (event.meetingIdSignOut === meetingId) return true;
				else {
					this.popupHelper.showToast('Incorrect QR code for event', 'danger');
					return false;
				}
			}
		} else {
			this.popupHelper.showToast("User isn't register for event", 'danger');
			return false;
		}
	}

	async validateManualCode() {
		if (await this.validateMeetingIdAndUser(this.manualCode, this.manualSelect)) {
			this.closePopover(true, this.manualSelect);
		}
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
