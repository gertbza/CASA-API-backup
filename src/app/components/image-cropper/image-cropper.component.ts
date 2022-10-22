import { Component, Input, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { NavigateService } from '@services/navigate.service';
import { AuthGuard } from '@guards/auth.guard';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { PopupHelper } from '@utils/popup-helper';

export interface cropperOptionsType {
	resizeImageToHeight?: number;
	resizeImageToWidth?: number;
	enableAspectRatio?: boolean;
	aspectRatio?: number;
	imageQuality?: number;
}

@Component({
	selector: 'app-image-cropper',
	templateUrl: './image-cropper.html',
	styleUrls: ['./image-cropper.scss'],
})
export class ImageCropperComponent implements OnInit {
	cropImageInput: string | File;
	imageFile: File = null;
	imageBase64: string = null;
	cropImageOutput: string;
	options: cropperOptionsType;

	constructor(
		private popoverController: PopoverController,
		public navigateService: NavigateService,
		private logger: LoggerService,
		public authGuard: AuthGuard,
		public popupHelper: PopupHelper
	) {}

	ngOnInit() {
		// set default Settings
		this.options = {
			resizeImageToWidth: 1024,
			resizeImageToHeight: 1024,
			aspectRatio: 1 / 1,
			enableAspectRatio: false,
			imageQuality: 65,
			...this.options,
		};

		if (typeof this.cropImageInput === 'string') {
			this.imageBase64 = this.cropImageInput;
		} else {
			this.imageFile = this.cropImageInput;
		}
	}

	imageCropped(event: ImageCroppedEvent) {
		this.cropImageOutput = event.base64;
	}

	CancelCrop() {
		this.closeModalDoNothing();
	}

	async SaveCrop() {
		this.closePopover();
	}

	closeModalDoNothing() {
		this.popoverController.dismiss();
	}

	closePopover() {
		this.popoverController.dismiss({
			result: this.cropImageOutput,
		});
	}
}
