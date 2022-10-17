import { GlobalsService } from '@services/globals.service';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { ModalController, PopoverController } from '@ionic/angular';
import { Injectable } from '@angular/core';
import { Camera, CameraDirection, CameraResultType, CameraSource } from '@capacitor/camera';
import { CanvasPopoverComponent } from '@components/canvas-popover/canvas-popover.component';
import imageCompression from 'browser-image-compression';
import { cropperOptionsType, ImageCropperComponent } from '@components/image-cropper/image-cropper.component';

@Injectable({
	providedIn: 'root',
})
export class PictureSketchHelper {
	constructor(
		public modalController: ModalController,
		private popoverController: PopoverController,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private globalsService: GlobalsService
	) {}

	// brings up the camera to take a picture
	// qualityOfImage must be a number between 1-100 and maxSize is the max size of the image in kB
	async takePicture(
		qualityOfImage: number = 65,
		maxSize: number = this.globalsService.maxFileSizeInBytes
	): Promise<string> {
		await this.checkForCameraPermissions();

		const image = await Camera.getPhoto({
			quality: qualityOfImage,
			allowEditing: true,
			direction: CameraDirection.Rear,
			width: 2048,
			height: 2048,
			resultType: CameraResultType.DataUrl,
			source: CameraSource.Camera,
		});

		// check if image need to be compressed then return
		return await this.checkIfImageNeedsCompressBase64(image.dataUrl, maxSize);
	}

	async checkForCameraPermissions() {
		try {
			let userMedia = await navigator.mediaDevices.getUserMedia({
				video: true,
				audio: false,
			});
			this.logger.info('picture sketch helper - User media:', userMedia);
			userMedia.getTracks().forEach((track) => {
				track.stop();
			});
		} catch (error) {
			this.logger.error('Camera Helper component - Camera error:', error);

			if (error.message.search('permission')) {
				this.cameraPermissionErrorMessage();
			}
			throw new Error(error);
		}
	}

	cameraPermissionErrorMessage() {
		this.popupHelper.showError(
			`Camera permissions denied.<br> To be able to take a picture we need permission to use the camera. <br>Please allow camera permissions in your browser settings for this webpage.<br><br>For more information please go to <a href="${
				location.origin + '/app/tabs/help'
			}" target="_blank" rel="noopener">FAQ section</a>.`
		);
	}

	// brings up the camera to take a picture
	// qualityOfImage must be a number between 1-100 and maxSize is the max size of the image in kB
	async getSignature(passedSketch: any = '', customClass: string = 'signature-popover-class') {
		let signatureSave = '';
		let tempSketch = passedSketch ? passedSketch : '';

		if (passedSketch?.changingThisBreaksApplicationSecurity) {
			// if the url has been sanitized then change directory to this
			tempSketch = passedSketch.changingThisBreaksApplicationSecurity
				? passedSketch.changingThisBreaksApplicationSecurity
				: '';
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
		await popover.present().then((data) => {});

		await popover.onDidDismiss().then((data) => {
			if (data.data) {
				signatureSave = data.data[0];
			}
		});

		if (signatureSave) return this.checkIfImageNeedsCompressBase64(signatureSave);
		else return null;
	}

	// this is responsible of presenting the canvas drawing page. data for editing a drawing is pass with componentsProps and then data is sent back with the onDidDismiss
	async sketchModal(
		editFlag: boolean = false,
		passedSketch?: any,
		maxSize: number = this.globalsService.maxFileSizeInBytes,
		customClass: string = 'sketch-modal-class'
	) {
		let tempSketch = '';
		let editedSketch = {};
		let newSketchArray = [];
		let tempData: string[] = [];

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

		await modalController.present().then((data) => {});

		await modalController.onDidDismiss().then((data) => {
			tempData = data.data;
		});

		// if no data return null
		if (!tempData) return null;

		if (editFlag === true) {
			// save the edited sketch

			editedSketch = await this.checkIfImageNeedsCompressBase64(tempData.shift(), maxSize);
		}

		// add the remain sketches to the end of the array
		for (const item of tempData) {
			newSketchArray.push(await this.checkIfImageNeedsCompressBase64(item, maxSize));
		}

		return { editedSketch: editedSketch, newSketchArray: newSketchArray };
	}

	//  this will compress the image
	async checkIfImageNeedsCompressFile(
		image: File,
		maxSize: number = this.globalsService.maxFileSizeInBytes,
		maxWidthOrHeight: number = 1536
	): Promise<File> {
		const options = {
			maxSizeMB: maxSize / 1024 / 1024,
			maxWidthOrHeight: maxWidthOrHeight,
			useWebWorker: true,
		};

		if (image.size >= maxSize && (image.type === 'image/jpeg' || image.type === 'image/png')) {
			try {
				this.popupHelper.showToast('Image too large. Attempting image compressing...', 'warning');
				const compressedFile = await imageCompression(image, options);
				image = new File([compressedFile], image.name, { type: image.type });
			} catch (error) {
				this.popupHelper.showToast('Failed to compress image. Please try reduce image size.', 'danger');
				this.logger.log('File compression error', error);
			}
		}

		return image;
	}

	// this will compress the image
	async checkIfImageNeedsCompressBase64(
		image: string,
		maxSize: number = this.globalsService.maxFileSizeInBytes,
		maxWidthOrHeight: number = 2048
	): Promise<string> {
		const options = {
			maxSizeMB: maxSize / 1024 / 1024,
			maxWidthOrHeight: maxWidthOrHeight,
			useWebWorker: true,
		};

		try {
			if (image.length * (3 / 4) - 1 >= maxSize) {
				this.popupHelper.showToast('Image too large. Attempting image compressing...', 'warning');
				let imageFile: File = await imageCompression.getFilefromDataUrl(image, 'tempImage');
				const compressedFile = await imageCompression(imageFile, options);
				return await imageCompression.getDataUrlFromFile(compressedFile);
			} else return image;
		} catch (error) {
			this.popupHelper.showToast('Failed to compress image. Please try reduce image size.', 'danger');
			this.logger.log('File compression error', error);
		}
	}

	//when uploading an image, crop using this
	async showCropper(image: string,imageQuality: number = 0.8, resizeImageToHeight: number = 0, resizeImageToWidth: number = 0, enableAspectRatio: boolean = true, aspectRatio: number = 1 / 1) {
		let result = null;
		const popover = await this.popoverController.create({
			component: ImageCropperComponent,
			componentProps: {
				cropImageInput: image,
				resizeToHeight: resizeImageToHeight,
				resizeToWidth: resizeImageToWidth,
				enableAspectRatio: enableAspectRatio,
				aspectRatio: aspectRatio,
				imageQuality: imageQuality,
			},
			cssClass: 'popover-width-large',
			translucent: true,
		});
		await popover.present();
		await popover.onDidDismiss().then((data) => {
			result = data.data?.result;
		});
		return result;
	}
}
