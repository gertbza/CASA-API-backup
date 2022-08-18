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

@Component({
	selector: 'app-image-cropper',
	templateUrl: './image-cropper.html',
	styleUrls: ['./image-cropper.scss'],
})
export class ImageCropperComponent implements OnInit {
	@Input() user: any;
	@Input() buttons?: {
		message: boolean;
		call: boolean;
		book: boolean;
	};

	cropImageInput: any;
	cropImageOutput: any;
	name: string = '';
	chosenPic: any;
	customFileUploads: CustomFileUploads = new CustomFileUploads();
	userId: number;
	
	constructor(
		private router: Router,
		private popoverController: PopoverController,
		public navigateService: NavigateService,
		private logger: LoggerService,
		private globalsService: GlobalsService,
		public authGuard: AuthGuard,
		public popupHelper: PopupHelper
	) {}

	ngOnInit() {
		this.logger.debug('user-bio.component ', this.user);

		if (this.user.id === this.globalsService.configData.userId) {
			this.buttons = {
				message: false,
				call: false,
				book: false,
			};
		}
	}

	imageCropped(event: ImageCroppedEvent) {
		this.cropImageOutput = event.base64;
	}

	CancelCrop() {
		this.closeModalDoNothing();
	}

	async SaveCrop() {

		this.chosenPic = await { type: 'file', data: this.cropImageOutput, name: this.name + '.jpg', ext: 'image/jpg' };
		await this.customFileUploads.base64UrltoFile(this.chosenPic.data, this.name+'.jpg').then((file) => {
			this.chosenPic.data = file;
		});
		this.closePopover();
	}
	async navigate() {}

	closeModalDoNothing() {
		this.popoverController.dismiss();
	}

	closePopover() {
		this.popoverController.dismiss({
			result: this.chosenPic.data
		});
	}
}
