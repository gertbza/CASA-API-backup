import { stringify } from 'querystring';
import { PopupHelper } from '@utils/popup-helper';
import { imageObj } from '@components/image-display/image-display.component';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
// import { FileService } from '@services/file.service';
import { ModalController, ActionSheetController } from '@ionic/angular';
import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import * as uuid from 'uuid';

@Component({
	selector: 'app-image-library',
	templateUrl: './image-library.component.html',
	styleUrls: ['./image-library.component.scss'],
})
export class ImageLibraryComponent implements OnInit {
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;

	passedBlogId: number = null;
	picImages: Array<imageObj> = [];
	sketchImages: Array<imageObj> = [];
	largestPictureIndex: number = 0;
	fileList = [];
	blogPost = true;
	filetype = 'blog';

	constructor(
		private modalController: ModalController,
		// private fileService: FileService,
		private pictureSketchHelper: PictureSketchHelper,
		private popupHelper: PopupHelper,
		public actionSheetController: ActionSheetController
	) {}

	ngOnInit() {
		if (!this.blogPost) {
			this.filetype = 'special';
		}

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
		await actionSheet.present().then((data) => {
			// this.canDeactivateService.checkIfComponentIsOpenFlag = true;
		});
		actionSheet.onDidDismiss().then((data) => {
			// this.canDeactivateService.checkIfComponentIsOpen(true);
		});
	}

	// this is used from uploading files selected but the user
	async saveFile(ev) {
		const files: Array<File> = ev.target.files;

		for (const item of files) {
			if (item.type === 'image/jpeg' || item.type === 'image/png') {
				let compressedImage = await this.pictureSketchHelper.checkIfImageNeedsCompressFile(item);
				// let imageObject = new imageObj(await this.fileService.blobToBase64(compressedImage));

				// this.picImages.push(imageObject);
				// if (
				// 	!(await this.imageUpload(
				// 		this.picImages[this.picImages.length - 1],
				// 		uuid.v4() + '_' + 'pic-' + (this.largestPictureIndex + 1)
				// 	))
				// ) {
				// 	// if Upload Fails do something
				// }
			} else {
				this.popupHelper.showToast('Please only upload images in .png, .jpg and .jpeg formats', 'warning');
			}
		}
	}

	// ===================== image functions ========================

	// brings up the camera to take a picture
	async takePicture() {
		let imageObject = await this.pictureSketchHelper.takePicture();

		// this.picImages.push(imageObject);
		// if (
		// 	!(await this.imageUpload(
		// 		this.picImages[this.picImages.length - 1],
		// 		uuid.v4() + '_' + 'pic-' + (this.largestPictureIndex + 1)
		// 	))
		// ) {
		// 	// if Upload Fails do something
		// }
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

	// this will download all images when loading page
	async downloadAllImages() {
		// get file list
		await this.reloadFileList();

		// this will loop through all files to create the empty arrays with no image. this can be used to show a loading icon
		for (const item of this.fileList) {
			this.picImages.push(new imageObj('', item.name, true));
		}

		// this will loop through all file to download them
		for (const item of this.fileList) {
			// let tempImage = await this.fileService.getFile(true, item.name, this.filetype, this.passedBlogId);
			// let index = this.picImages.findIndex((obj) => obj.name === item.name);
			// if (index != -1) this.picImages[index].image = tempImage;
			// else this.popupHelper.showToast('Error downloading image from the server.', 'danger');
		}
	}

	// this will update the file list but also set the largest index currently in use
	async reloadFileList() {
		// load files list and check for matches
		// let tempFileList = await this.fileService.getFileList(this.filetype, this.passedBlogId);
		// // this is use to check for the number could on files named with 'pic-' so the next image upload doesn't overwrite the image
		// this.fileList = tempFileList.filter((item) => item.name.includes('pic-') === true);
		// for (const item of this.fileList) {
		// 	let tempName = item.name.split('-');
		// 	let tempIndex = tempName[tempName.length - 1].split('.')[0];
		// 	if (!isNaN(tempIndex)) {
		// 		tempIndex = Number(tempIndex);
		// 		if (tempIndex > this.largestPictureIndex) this.largestPictureIndex = tempIndex;
		// 	}
		// }
	}

	// pass the image object to the function but make sure it is by reference and not copying the object otherwise it won't work
	async imageUpload(object, fileNameNoExtension: string) {
		// // this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
		// let tempSub = this.fileService.uploadProgress.subscribe((value) => {
		// 	object.uploadProgress = value;
		// });
		// // upload image
		// let results: any = await this.fileService.postFile(
		// 	object.image,
		// 	fileNameNoExtension,
		// 	this.filetype,
		// 	this.passedBlogId,
		// 	'',
		// 	-1,
		// 	object
		// );
		// // add to the index on each upload
		// this.largestPictureIndex += 1;
		// // unsubscribe from the variable
		// tempSub.unsubscribe();
		// if (results.message === 'Success') {
		// 	object.name = results.file;
		// 	object.uploaded = true;
		// 	return true;
		// } else {
		// 	object.uploaded = false;
		// 	object.uploadError = true;
		// 	return false;
		// }
	}

	// this will delete a file on the serve and return true if successful
	async deleteFile(fileName: string) {
		// let results = await this.fileService.deleteFile(fileName, this.filetype, this.passedBlogId);
		// if (results.message === 'Deleted') {
		// 	return true;
		// } else {
		// 	return false;
		// }
	}
}
