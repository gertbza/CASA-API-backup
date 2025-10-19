import { EventService } from './../../../services/event.service';
import { PopupHelper } from './../../utils/popup-helper';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { PopoverController } from '@ionic/angular';
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { Html5QrcodeSupportedFormats, Html5Qrcode } from 'html5-qrcode';
import { qrCodeObjType } from '@pages/event-configuration/qr-downloader/qr-downloader.component';
import { CodeInputComponent } from 'angular-code-input';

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

export interface scanResultType {
	success?: boolean;
}

@Component({
	selector: 'app-code-scanner',
	templateUrl: './code-scanner.component.html',
	styleUrls: ['./code-scanner.component.scss'],
})
export class CodeScannerComponent implements OnInit {
	@ViewChild('qr-canvas') hiddenCanvas: ElementRef;
	@ViewChild('reader') readerElement: ElementRef;
	@ViewChild('codeInput') codeInput!: CodeInputComponent;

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

	// scanner
	html5QrCode: Html5Qrcode;
	scannerRatio: number = 1;

	verified: boolean = false;
	loadingScanner: boolean = true;
	error: boolean = false;
	manualCode: string = '';

	ngOnInit() {}

	ionViewDidEnter() {
		this.setupScanner();

		// this event lister captures paste data
		const target = document.getElementById('codeInput');
		target.addEventListener('paste', this.capturePaste, true);
		
		// Add a click listener to the code input to handle focus
		target.addEventListener('click', this.handleCodeInputClick, true);
	}

	ionViewCanLeave() {
		const target = document.getElementById('codeInput');
		target.removeEventListener('paste', this.capturePaste, true);
		target.removeEventListener('click', this.handleCodeInputClick, true);
	}

	// Handler for clicks on the code input component
	handleCodeInputClick = (event) => {
		// If the code is empty, focus on the first digit
		if (!this.manualCode || this.manualCode.trim() === '') {
			// Prevent the default click behavior
			event.preventDefault();
			// Focus on the first field
			this.codeInput.focusOnField(0);
		}
	};

	capturePaste = (event) => {
		// Stop data actually being pasted into component
		event.stopPropagation();
		event.preventDefault();

		// get paste data
		let paste = (event.clipboardData || (window as any).clipboardData).getData('text');
		this.manualCode = paste.replace(/ /g, '');
		if (this.manualCode?.length === 11) this.codeInput.codeCompleted.emit(this.manualCode);

		return false;
	};

	async setupScanner() {
		try {
			this.html5QrCode = new Html5Qrcode('reader', {
				formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
				verbose: false,
				useBarCodeDetectorIfSupported: true,
			});

			await this.html5QrCode.start(
				{ facingMode: 'environment' },
				{
					fps: 30, // Optional, frame per seconds for qr code scanning
					aspectRatio: this.scannerRatio,
					qrbox: this.qrBoxFunction, // Optional, if you want bounded box UI
				},
				this.onScanSuccess.bind(this),
				(onFail) => {}
			);

			// ends the loading screen
			this.loadingScanner = false;
		} catch (error) {
			// Start failed, handle it.
			this.logger.log('Error occurred loading the scanner', error);
			// to show error message
			this.error = true;
			// change focus to input
			this.codeInput.focusOnField(0);
			if (error?.includes('Permission denied')) {
				// check if camera permissions is an issue
				this.pictureSketchHelper.checkForCameraPermissions();
			} else {
				this.popupHelper.showToast(
					'Cannot open scanner as other apps may be using the camera. Please enter meeting code.',
					'warning'
				);
			}
		}
	}

	// Square QR box with edge size = 70% of the smaller edge of the viewfinder.
	qrBoxFunction(viewfinderWidth, viewfinderHeight) {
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
		this.logger.log('scan is good');
		this.checkingQRCode = true;

		if (decodedText !== this.lastScannedQRCode) {
			this.lastScannedQRCode = decodedText;

			try {
				// decode JSON object
				let tempObj: qrCodeObjType = JSON.parse(decodedText);
				this.logger.log('scanner data', tempObj);

				// confirm the variable are available
				if (tempObj.eventId && (tempObj.meetingIdSignIn || tempObj.meetingIdSignOut)) {
					if (tempObj.eventId === this.eventId) {
						try {
							if (tempObj?.meetingIdSignIn) {
								await this.validateMeetingId(tempObj?.meetingIdSignIn, 'SIGN IN');
							} else {
								await this.validateMeetingId(tempObj?.meetingIdSignOut, 'SIGN OUT');
							}
						} catch (error) {
							// used to catch the error so the showToast isn't shown for this
						}
					} else {
						this.logger.log('failed incorrect qr');
						this.popupHelper.showToast('Incorrect event QR Code', 'danger');
					}
				} else {
					this.logger.log(
						'failed to validate',
						tempObj?.eventId,
						tempObj?.meetingIdSignIn,
						tempObj?.meetingIdSignOut
					);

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

	closePopover(success: boolean = false) {
		this.popoverController.dismiss({
			success: success,
		});
	}

	async validateMeetingId(meetingId: string, type?: selectorType) {
		// removes all spaces
		meetingId = meetingId.replace(/ /g, '');

		// calculate checksum
		let checksum = meetingId
			.substring(0, 7)
			.split('')
			.map(Number)
			.reduce(function (a, b) {
				return a + b;
			}, 0);

		// check meeting before submitting to the API
		if (
			checksum !== Number(meetingId.substring(8, 11)) ||
			(meetingId.charAt(7) !== '1' && meetingId.charAt(7) !== '6')
		) {
			return this.popupHelper.showToast('Invalid meeting it QR Code Please try again.', 'danger');
		}

		if (type === 'SIGN IN' || meetingId.charAt(7) === '1') {
			await this.eventService.signInUser(this.eventId, this.globalsService.configData.userId, meetingId);
		} else {
			await this.eventService.signOutUser(this.eventId, this.globalsService.configData.userId, meetingId);
		}
		this.closePopover(true);
	}

	disableCloseButtonUtilScannerIsOpenOrErrored(): boolean {
		if (!(this.html5QrCode?.getState() === 2 || this.html5QrCode?.getState() === 3) && !this.error) {
			return true;
		} else return false;
	}

	async ngOnDestroy() {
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
			} else if (!this.error) {
				this.popupHelper.showToast('Failed to close scanner correctly.', 'warning');
			}
		}
	}
}