import { Component, OnInit, SimpleChanges, Input, ViewChild, ElementRef } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';

interface fileType {
	file?: File;
	name: string;
	uploaded?: boolean;
	uploadProgress: number;
	uploadError?: boolean;
	icon: string;
	disableButton: boolean;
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

	constructor() {}

	ngOnInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.onPageLoad();
		}
	}

	onPageLoad() {
		this.filesLoaded = true;
	}

	// ====================== file functions =========================

	async downloadFile(fileObj: fileType) {
		let tempFile = fileObj.file;
		// let tempFile = await this.fileService.getFile(
		// 	false,
		// 	fileName,
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );

		// this will start a download of the file
		fileDownloader(tempFile, fileObj.name);

		// this opens a new window the point to a local url
		// const url = window.URL.createObjectURL(tempFile);
		// window.open(url);
	}

	// this is used from uploading files selected but the user
	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			// show a temporary file with upload progress
			this.fileList.push({
				file: item,
				icon: '/assets/icons/file.jpeg',
				name: item.name,
				uploaded: true,
				uploadProgress: 0,
				disableButton: false,
			});

			// // this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
			// let tempSub = this.fileService.uploadProgress.subscribe((value) => {
			// 	this.fileList[this.fileList.length - 1].uploadProgress = value;
			// });
			// // upload image
			// let results: any = await this.fileService.postFile(
			// 	item,
			// 	item.name.substring(0, item.name.lastIndexOf('.')),
			// 	'accidentByMbr',
			// 	this.quoteForm.value.accidentReportId,
			// 	'quote',
			// 	this.variables.accidentCreatorUserId
			// );
			// // unsubscribe from the variable
			// tempSub.unsubscribe();
		}
		// reload file List
		// this.reloadFileList();

		// reset the input value otherwise it won't trigger the function again if the same file is selected
		this.fileInput.nativeElement.value = null;
	}

	async reloadFileList() {
		// // load files list and check for matches
		// this.variables.fileList = await this.fileService.getFileList(
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );
		// // this is use to check for the number could on files named with 'pic-' so the next image upload doesn't overwrite the image
		// let matchedImageNames = this.variables.fileList.filter((item) => item.name.includes('pic-') === true);
		// for (const item of matchedImageNames) {
		// 	let tempIndex = item.name.split('-')[1].split('.')[0];
		// 	if (!isNaN(tempIndex)) {
		// 		tempIndex = Number(tempIndex);
		// 		if (tempIndex > this.variables.largestPictureIndex) this.variables.largestPictureIndex = tempIndex;
		// 	}
		// }
		// this.variables.filesLoaded = true;
	}
	// this will delete a file on the serve and return true if successful
	async deleteFile(fileName: string) {
		let index = this.fileList.findIndex((obj) => obj.name === fileName);
		this.fileList.splice(index, 1);

		// let results = await this.fileService.deleteFile(
		// 	fileName,
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );
		// if (results.message === 'Deleted') {
		// 	// reload file List
		// 	this.reloadFileList();
		// 	return true;
		// } else {
		// 	return false;
		// }
	}
}
