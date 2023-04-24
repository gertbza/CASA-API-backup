import { PopupHelper } from '@utils/popup-helper';
import { imageObj } from '@components/image-display/image-display.component';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { ModalController, ActionSheetController } from '@ionic/angular';
import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import * as uuid from 'uuid';
import { FileService, uploadEventType } from '@services/file.service';

@Component({
	selector: 'app-image-library',
	templateUrl: './image-library.component.html',
	styleUrls: ['./image-library.component.scss'],
})
export class ImageLibraryComponent implements OnInit {
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;

	passedEventId: number = null;
	picImages: Array<imageObj> = [];
	sketchImages: Array<imageObj> = [];
	largestPictureIndex: number = 0;
	fileList: string[] = [];
	blogPost = true;
	filetype = 'eventHtml';

	constructor(
		private modalController: ModalController,
		private fileService: FileService,
		private pictureSketchHelper: PictureSketchHelper,
		private popupHelper: PopupHelper,
		public actionSheetController: ActionSheetController
	) {}

	ngOnInit() {
		this.downloadAllImages();
	}

	async closeModal(imageIndex: string = null) {
		if (imageIndex !== null) {
			// sends a image URL back when modal closes
			this.modalController.dismiss({
				imageName: this.picImages[imageIndex].name,
			});
		} else {
			this.modalController.dismiss(null);
		}
	}

	// ===================== image functions ========================

	// this is to offer the user if they want to take a picture or select files
	async fileOrImageSelector() {
		const actionSheet = await this.actionSheetController.create({
			// mode: 'ios',
			header: 'Image Source',
			buttons: [
				{
					text: 'Camera',
					icon: 'camera',
					handler: () => {
						this.takePicture();
					},
				},
				{
					text: 'Attachments',
					icon: 'attach-outline',
					handler: () => {
						this.fileInput.nativeElement.click();
					},
				},
			],
		});
		await actionSheet.present().then((data) => {});
		actionSheet.onDidDismiss().then((data) => {});
	}

	// this is used from uploading files selected but the user
	async saveFile(ev) {
		const files: Array<File> = ev.target.files;

		for (const item of files) {
			if (item.type === 'image/jpeg' || item.type === 'image/png') {
				let croppedImage = await this.pictureSketchHelper.showCropper(item);

				let imageObject = new imageObj(croppedImage);

				this.picImages.push(imageObject);
				this.imageUpload(
					this.picImages[this.picImages.length - 1],
					uuid.v4() + '_' + 'pic-' + (this.largestPictureIndex + 1)
				);
			} else {
				this.popupHelper.showToast('Please only upload images in .png, .jpg and .jpeg formats', 'warning');
			}
		}
		// reset the input value otherwise it won't trigger the function again if the same file is selected
		this.fileInput.nativeElement.value = null;
	}

	// brings up the camera to take a picture
	async takePicture() {
		// crop image
		let croppedImage = await this.pictureSketchHelper.showCropper(await this.pictureSketchHelper.takePicture());

		let imageObject = new imageObj(croppedImage);

		this.picImages.push(imageObject);
		this.imageUpload(
			this.picImages[this.picImages.length - 1],
			uuid.v4() + '_' + 'pic-' + (this.largestPictureIndex + 1)
		);
		{
			// if Upload Fails do something
		}
	}

	// this will download all images when loading page
	async downloadAllImages() {
		// get file list
		await this.reloadFileList();

		// this will loop through all files to create the empty arrays with no image. this can be used to show a loading icon
		for (const item of this.fileList) {
			this.picImages.push(new imageObj('', item, true));
		}

		// this will loop through all file to download them
		for (const item of this.fileList) {
			let tempImage = await this.fileService.getFile(true, item, this.filetype, this.passedEventId);
			let index = this.picImages.findIndex((obj) => obj.name === item);
			if (index != -1) this.picImages[index].image = tempImage;
			else this.popupHelper.showToast('Error downloading image from the server.', 'danger');
		}
	}

	// this will update the file list but also set the largest index currently in use
	async reloadFileList() {
		// load files list and check for matches
		let tempFileList = await this.fileService.getFileList(this.filetype, this.passedEventId);
		// this is use to check for the number could on files named with 'pic-' so the next image upload doesn't overwrite the image
		this.fileList = tempFileList.filter((item) => item.includes('pic-') === true);
		for (const item of this.fileList) {
			let tempName = item.split('-');
			let tempIndex = Number(tempName[tempName.length - 1].split('.')[0]);
			if (!isNaN(tempIndex)) {
				tempIndex = Number(tempIndex);
				if (tempIndex > this.largestPictureIndex) this.largestPictureIndex = tempIndex;
			}
		}
	}

	// pass the image object to the function but make sure it is by reference and not copying the object otherwise it won't work
	async imageUpload(object, fileNameNoExtension: string) {
		// upload image
		this.fileService.postFile(object.image, fileNameNoExtension, this.filetype, this.passedEventId, '').subscribe({
			next: (results) => {
				if (results.type === uploadEventType.fileUploadProgress) {
					object.uploadProgress = results.progress;
				} else if (results.type === uploadEventType.fileUploadComplete) {
					// unsubscribe from the variable
					if (results?.response?.results[0]?.message === 'Success') {
						// add to the index on each upload
						this.largestPictureIndex += 1;
						// update object information
						object.name = results?.response?.results[0]?.file;
						object.uploaded = true;
						return true;
					} else {
						if (results?.response?.results[0]?.error) {
							this.popupHelper.showToast(results?.response?.results[0]?.error, 'danger');
						} else {
							this.popupHelper.showToast('Failed to import file.', 'danger');
						}
						object.uploaded = false;
						object.uploadError = true;
						object.uploadProgress = 0;
					}
				}
			},
			error: (error) => {
				object.uploaded = false;
				object.uploadError = true;
				object.uploadProgress = 0;
				if (
					!(
						error?.toString()?.includes('File is too large') ||
						error?.toString()?.includes('File format not supported')
					)
				) {
					this.popupHelper.showToast('Failed to import file.', 'danger');
				}
			},
		});
	}

	// used to remove images
	async deleteImage(index: number) {
		if (
			await this.popupHelper.showConfirmReturnTrueFalse(
				'Delete Image',
				'Would you like to delete this image',
				'Accept',
				'Decline'
			)
		) {
			if (this.picImages[index].uploaded === false || (await this.deleteFile(this.picImages[index].name))) {
				this.picImages.splice(index, 1);
			}
		}
	}

	// this will delete a file on the serve and return true if successful
	async deleteFile(fileName: string) {
		let results = await this.fileService.deleteFile(fileName, this.filetype, this.passedEventId);
		if (results.message === 'Deleted') {
			return true;
		} else {
			return false;
		}
	}
}
