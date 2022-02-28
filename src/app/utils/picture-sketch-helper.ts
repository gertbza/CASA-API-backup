import { stringify } from 'querystring';
import { PopupHelper } from '@utils/popup-helper';
import { NgxLoggerLevel, NGXLogger } from 'ngx-logger';
import { ModalController, PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';
import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { imageObj } from '@components/image-display/image-display.component';
import { NgxImageCompressService } from 'ngx-image-compress';
import { CanvasPopoverComponent } from '@components/canvas-popover/canvas-popover.component';

@Injectable({
	providedIn: 'root',
})
export class PictureSketchHelper {
	constructor(
		public modalController: ModalController,
		private popoverController: PopoverController,
		private imageCompress: NgxImageCompressService,
		private logger: NGXLogger,
		private popupHelper: PopupHelper
	) {}

	// brings up the camera to take a picture
	// qualityOfImage must be a number between 1-100 and maxSize is the max size of the image in kB
	async takePicture(qualityOfImage: number = 65, maxSize: number = 500000) {
		const cameraPermissions = await Camera.checkPermissions();
		if (cameraPermissions.camera === 'denied') {
			this.popupHelper.showToast(
				'Camera permission denied. Please reset permission in your browser settings',
				'danger'
			);
			throw new Error('Permissions for camera not granted');
		} else {
			const image = await Camera.getPhoto({
				quality: qualityOfImage,
				allowEditing: true,
				width: 2048,
				height: 2048,
				resultType: CameraResultType.DataUrl,
				source: CameraSource.Camera,
			});

			// check if image need to be compressed then return
			return new imageObj(await this.checkIfFileNeedsCompress(image.dataUrl, maxSize));
		}
	}

	// brings up the camera to take a picture
	// qualityOfImage must be a number between 1-100 and maxSize is the max size of the image in kB
	async getSignature(
		passedSketch: any = '',
		editFlag: boolean = false,
		customClass: string = 'signature-popover-class'
	) {
		let signatureSave = '';
		let tempSketch = '';

		if (passedSketch.changingThisBreaksApplicationSecurity) {
			// if the url has been sanitized then change directory to this
			tempSketch = passedSketch.changingThisBreaksApplicationSecurity;
		} else {
			tempSketch = passedSketch;
		}

		const popover = await this.popoverController.create({
			component: CanvasPopoverComponent,
			cssClass: customClass,
			// event: event,
			backdropDismiss: false,
			translucent: true,
			animated: false,
			componentProps: {
				signatureDraw: true,
				canvasSavePass: tempSketch,
			},
		});
		await popover.present();

		await popover.onDidDismiss().then((data) => {
			signatureSave = data.data[0];
		});
		if (signatureSave) return new imageObj(signatureSave, null, false, editFlag);
		else return new imageObj('noImage');
	}

	// this is responsible of presenting the canvas drawing page. data for editing a drawing is pass with componentsProps and then data is sent back with the onDidDismiss
	async sketchModal(
		editFlag: boolean = false,
		passedSketch?: any,
		maxSize: number = 500000,
		customClass: string = 'sketch-modal-class'
	) {
		let tempSketch = '';
		let editedSketch = {};
		let newSketchArray = [];
		let tempData: any = [];

		//run this if there is a edit flag
		if (editFlag === true) {
			// pass through the image to be edited
			if (passedSketch.changingThisBreaksApplicationSecurity) {
				// if the url has been sanitized then change directory to this
				tempSketch = passedSketch.changingThisBreaksApplicationSecurity;
			} else {
				tempSketch = passedSketch;
			}
		} else {
		}

		const modalController = await this.modalController.create({
			component: CanvasPopoverComponent,
			cssClass: customClass,
			backdropDismiss: false,
			componentProps: {
				sketchDraw: true,
				canvasSavePass: tempSketch,
			},
		});

		await modalController.present();

		await modalController.onDidDismiss().then((data) => {
			tempData = data;
		});

		if (editFlag === true) {
			// save the edited sketch

			editedSketch = new imageObj(
				await this.checkIfFileNeedsCompress(tempData.data.shift(), maxSize),
				null,
				false,
				true
			);
		}

		// add the remain sketches to the end of the array
		for (const item of tempData.data) {
			newSketchArray.push(new imageObj(await this.checkIfFileNeedsCompress(item, maxSize), null, false, true));
		}

		return { editedSketch: editedSketch, newSketchArray: newSketchArray };
	}

	// this will compress the image
	async checkIfFileNeedsCompress(imageBase64: string, maxSize: number) {
		let compressedImage = '';
		let tempImage = '';
		let currentRatio = 75;
		let currentQuality = (100 * maxSize) / this.imageCompress.byteCount(imageBase64);

		try {
			// check if file needs compression
			if (this.imageCompress.byteCount(imageBase64) > maxSize) {
				this.logger.log('Image needs compression. Image size: ', this.imageCompress.byteCount(imageBase64));
				for (let i = 0; i < 17; i++) {
					// used to keep quality between 1 and 100. i found about 80 might not compress much
					if (currentQuality < 10) {
						currentQuality = 10;
					} else if (currentQuality > 80) {
						currentQuality = 80;
					}

					this.logger.log(
						`Size in bytes was in loop No.${i} (Beginning): `,
						this.imageCompress.byteCount(imageBase64)
					);
					this.logger.log(
						`Quality in loop No.${i} : `,
						currentQuality,
						` Ratio in loop No.${i} : `,
						currentRatio
					);

					await this.imageCompress
						.compressFile(imageBase64, 1, currentRatio, currentQuality)
						.then((result) => {
							tempImage = result;
						});
					this.logger.log(
						`Size in bytes was in loop No.${i} (End): `,
						this.imageCompress.byteCount(tempImage)
					);

					// check if image has been compressed enough
					if (this.imageCompress.byteCount(tempImage) < maxSize) {
						compressedImage = tempImage;
						this.logger.log('Done compression:', this.imageCompress.byteCount(compressedImage));
						return compressedImage;
					}
					// check if current Quality is equal to 1 and if the image is still bigger than the min size
					else if (this.imageCompress.byteCount(tempImage) > maxSize && currentQuality === 1) {
						break;
					}
					// reduce image quality
					else {
						currentQuality = currentQuality - 5;
					}
					if (i > 3) {
						currentRatio = currentRatio - 5;
					}
				}
			} else {
				this.logger.log(
					"Image doesn't need compression. Image size: ",
					this.imageCompress.byteCount(imageBase64)
				);
				return imageBase64;
			}

			throw new Error('Failed to compress image');
		} catch (error) {
			this.popupHelper.showToast('Failed to compress image. Please try reduce image size.', 'danger');
			throw error;
		}
	}
}
