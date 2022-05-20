import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { PopupHelper } from '@utils/popup-helper';
import { Component, OnInit, SimpleChanges, Input, ViewChild, ElementRef } from '@angular/core';
import { FileService } from '@services/file.service';
import { saveAs as fileDownloader } from 'file-saver';

interface fileType {
	file?: File;
	name: string;
	uploaded?: boolean;
	uploadProgress: number;
	uploadError?: boolean;
	icon: string;
}
@Component({
	selector: 'app-uploads',
	templateUrl: './uploads.component.html',
	styleUrls: ['./uploads.component.scss'],
})
export class UploadsComponent implements OnInit {
	@Input() reloadPageData: boolean;
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;

	fileList: fileType[] = [];
	filesLoaded: boolean = false;
	filetype = 'eventUpload';
	eventId = 1;
	largestPictureIndex: number = 0;

	constructor(
		public fileService: FileService,
		private popupHelper: PopupHelper,
		private pictureSketchHelper: PictureSketchHelper
	) {}

	ngOnInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.onPageLoad();
		}
	}

	onPageLoad() {
		this.reloadFileList();
		this.filesLoaded = true;
	}

	// ====================== file functions =========================

	async downloadFile(fileObj: fileType) {
		let tempFile = await this.fileService.getFile(false, fileObj.name, this.filetype, this.eventId);

		// this will start a download of the file
		fileDownloader(tempFile, fileObj.name);
	}

	// this is used from uploading files selected but the user
	async saveFile(ev) {
		const files: Array<File> = ev.target.files;

		for (const item of files) {
			if (!this.fileList.some((obj) => obj.name === item.name)) {
				let tempObj: fileType = {
					name: item.name,
					uploaded: false,
					uploadProgress: 1,
					uploadError: false,
					icon: this.fileService.getIconImageLocation(item.name),
				};

				this.fileList.push(tempObj);

				this.imageUpload(item);
			} else {
				this.popupHelper.showToast('File already exists with the same name', 'warning');
			}
		}

		// reset the input value otherwise it won't trigger the function again if the same file is selected
		this.fileInput.nativeElement.value = null;
	}

	// pass the image object to the function but make sure it is by reference and not copying the object otherwise it won't work
	async imageUpload(file: File) {
		// this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
		let tempSub = this.fileService.uploadProgress.subscribe((value) => {
			this.fileList[this.fileList.length - 1].uploadProgress = value;
		});
		// upload image
		let results: any = await this.fileService.postFile(
			file,
			file.name.replace(/\.[^/.]+$/, ''),
			this.filetype,
			this.eventId
		);

		// add to the index on each upload
		this.largestPictureIndex += 1;
		// unsubscribe from the variable
		tempSub.unsubscribe();
		if (results?.message === 'Success') {
			this.fileList[this.fileList.length - 1].name = results.file;
			this.fileList[this.fileList.length - 1].uploaded = true;
		} else {
			this.fileList.pop();
		}
	}

	async reloadFileList() {
		// load files list and check for matches
		let tempFileList: string[] = await this.fileService.getFileList(this.filetype, this.eventId);
		// this is use to check for the number could on files named with 'pic-' so the next image upload doesn't overwrite the image
		let matchedImageNames = tempFileList.filter((item) => item.includes('pic-') === true);
		for (const item of matchedImageNames) {
			let tempIndex = Number(item.split('-')[1].split('.')[0]);
			if (!isNaN(tempIndex)) {
				tempIndex = Number(tempIndex);
				if (tempIndex > this.largestPictureIndex) this.largestPictureIndex = tempIndex;
			}
		}

		// reset the file list
		this.fileList = [];

		for (const item of tempFileList) {
			let tempObj: fileType = {
				name: item,
				uploaded: true,
				uploadProgress: 0,
				uploadError: false,
				icon: this.fileService.getIconImageLocation(item),
			};
			this.fileList.push(tempObj);
		}
	}

	// this will delete a file on the serve and return true if successful
	async deleteFile(fileName: string) {
		if (
			await this.popupHelper.showConfirmReturnTrueFalse(
				'Delete file',
				'Would you like to delete this file',
				'Accept',
				'Decline'
			)
		) {
			let results = await this.fileService.deleteFile(fileName, this.filetype, this.eventId);

			if (results.message === 'Deleted') {
				this.popupHelper.showToast('File deleted', 'success');
			}
			// reload file List
			this.reloadFileList();
		}
	}
}
