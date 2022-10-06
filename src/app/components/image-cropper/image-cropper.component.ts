import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';
import { NavigateService } from '@services/navigate.service';
import { AuthGuard } from '@guards/auth.guard';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { CustomFileUploads } from '@utils/fileUploads';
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
	cropImageInput: any;
	cropImageOutput: any;
	imageQuality: number = 80;
	enableAspectRatio: boolean = false;
	options: cropperOptionsType;
	resizeToWidth: number = 0;
	resizeToHeight: number = 0;
	aspectRatio: number = 1/1;

	constructor(
		private popoverController: PopoverController,
		public navigateService: NavigateService,
		private logger: LoggerService,
		public authGuard: AuthGuard,
		public popupHelper: PopupHelper
	) {}

	ngOnInit() {
		this.logger.log('image-cropper height',this.resizeToHeight, 'width', this.resizeToWidth, 'aspectRatio', this.aspectRatio);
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
