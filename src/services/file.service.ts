import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { imageObj } from './../app/components/image-display/image-display.component';
import { map } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { PopupHelper } from '@utils/popup-helper';
import { Injectable } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom, Observable } from 'rxjs';
import { BehaviorSubject } from 'rxjs';

export const enum uploadEventType {
	fileInfo = 0,
	fileUploadProgress = 1,
	fileUploadComplete = 2,
}

@Injectable({
	providedIn: 'root',
})
export class FileService {
	allowedFileTypes = [];

	constructor(
		private logger: LoggerService,
		private http: HttpClient,
		private globalsService: GlobalsService,
		private popupHelper: PopupHelper,
		private pictureSketchHelper: PictureSketchHelper
	) {
		this.getAcceptedFileTypesAndSize();
	}

	// this will convert the base64 string into a blob that can be sent to the server
	dataURItoBlob(dataURI, contentType) {
		const byteString = window.atob(dataURI);
		const arrayBuffer = new ArrayBuffer(byteString.length);
		const int8Array = new Uint8Array(arrayBuffer);
		for (let i = 0; i < byteString.length; i++) {
			int8Array[i] = byteString.charCodeAt(i);
		}

		const blob = new Blob([int8Array], { type: contentType });
		return blob;
	}

	// converts blob to base 64 for when the image is received from the server
	async blobToBase64(blob): Promise<string> {
		return new Promise((resolve, reject) => {
			let reader = new FileReader();
			let base64data: any;
			reader.readAsDataURL(blob);
			reader.onloadend = function () {
				base64data = reader.result;
				resolve(String(base64data));
			};
		});
	}

	urlStringCreatorForFileAPI(sectionType: string, passedId: number, folderName: string) {
		let tempURLString = `?type=${sectionType}`;

		if (passedId !== -1) {
			if (sectionType === 'product') {
				tempURLString += `&productId=${passedId}`;
				this.logger.log('The passed id is set');
			} else if (
				sectionType === 'eventHtml' ||
				sectionType === 'eventUpload' ||
				sectionType === 'eventCpd' ||
				sectionType === 'eventInvite'
			) {
				// if it is for the eventHtml then add the id to the URL
				tempURLString += `&eventId=${passedId}`;
			}
		} else {
			this.logger.log('The passed id is incorrect');
		}
		return tempURLString;
	}

	// this return the a list of allowed file types
	async getAcceptedFileTypesAndSize() {
		try {
			if (this.allowedFileTypes.length === 0) {
				// let results = await this.http
				let results: any = await lastValueFrom(
					this.http.get<any>(this.globalsService.baseUrl + '/stat/filetypes')
				);
				this.allowedFileTypes = results.filetypes;
			}
			return this.allowedFileTypes;
		} catch (error) {
			throw error;
		}
	}

	getIconImageLocation(fileName: string) {
		let fileExtension = fileName.split('.').pop();
		let tempIconString = '';

		if (fileExtension === 'xls' || fileExtension === 'xlsx') {
			tempIconString = '/assets/file-icons/excel.jpeg';
		} else if (fileExtension === 'pdf') {
			tempIconString = '/assets/file-icons/pdf.jpeg';
		} else if (fileExtension === 'doc' || fileExtension === 'docx') {
			tempIconString = '/assets/file-icons/word.jpeg';
		} else if (fileExtension === 'ppt' || fileExtension === 'pptx') {
			tempIconString = '/assets/file-icons/power-point.jpeg';
		} else if (fileExtension === 'jpg' || fileExtension === 'jpeg' || fileExtension === 'png') {
			tempIconString = '/assets/file-icons/image.svg';
		} else if (fileExtension === 'mpp') {
			tempIconString = '/assets/file-icons/file.jpeg';
		} else if (fileExtension === 'tst') {
			tempIconString = '/assets/file-icons/file.jpeg';
		} else {
			tempIconString = '/assets/file-icons/file.jpeg';
		}

		return tempIconString;
	}

	// this return the image list from the server if there is ss specific error of no director then it will return true so the image downloads can be skipped in the survey-tab component
	async getFileList(sectionType: string, passedId: number = -1, folderName: string = '') {
		this.logger.log('cropper....additional',passedId)
		let tempURLString = this.urlStringCreatorForFileAPI(sectionType, passedId, folderName);

		try {
			// let results = await this.http
			let { fileList } = await lastValueFrom(
				this.http.get<any>(this.globalsService.baseUrl + `/stat/file-list${tempURLString}`)
			);

			this.logger.info('File List Information', fileList);

			return fileList;
		} catch (error) {
			this.popupHelper.showToast('Failed to get file list', 'danger');
			throw error;
		}
	}

	// this will get the image from the server in an xml type files but it is converted to a base64 string before sending the data back to the component
	async getFile(
		base64Output: boolean,
		fileName: string,
		sectionType: string,
		passedId: number = -1,
		folderName: string = ''
	) {
		let base64Image: any;

		let tempURLString = this.urlStringCreatorForFileAPI(sectionType, passedId, folderName);

		try {
			let results: any = await lastValueFrom(
				this.http.get<any>(
					this.globalsService.baseUrl + `/stat/file-download${tempURLString}&fileName=${fileName}`,
					{
						reportProgress: true,
						observe: 'events',
						responseType: 'blob' as 'json',
					}
				)
			);

			// return base64 string
			if (base64Output === true) {
				base64Image = String(await this.blobToBase64(results.body));
				return base64Image;
			}
			// return file
			else {
				return results.body;
			}
		} catch (error) {
			this.popupHelper.showToast('Failed download image', 'danger');
			throw error;
		}
	}

	// this will post a base64 string of an image to the server. it first converts the string to blob/file then it stored in a formdata variable to be sent
	postFile(
		fileOrImage: File | String,
		fileName: string,
		sectionType: string,
		passedId: number = -1,
		folderName: string = ''
	): Observable<any> {
		return new Observable((subscriber) => {
			try {
				let sendFile = new FormData();
				let tempFile: File;
				let fileType = '';
				let fileExtension = '';
				let fileSize = 0;
				let maxFileSize = this.globalsService.maxFileSizeInBytes;
				this.logger.info('getting', fileName, sectionType, passedId, folderName);
				// if the passed data is in a string format then run this
				if (typeof fileOrImage === 'string') {
					// get image string and get image type
					let tempString = fileOrImage.split(';base64,');
					fileType = tempString[0].split(':')[1];
					fileExtension = fileType.split('/')[1];

					// convert from string to blob
					tempFile = new File([this.dataURItoBlob(tempString[1], fileType)], fileName + '.' + fileExtension, {
						type: fileType,
					});
				}
				// if the passed data os a file then run this
				else if (fileOrImage instanceof File) {
					tempFile = fileOrImage;
				}

				this.pictureSketchHelper
					.checkIfImageNeedsCompressFile(tempFile)
					.then((res: File) => {
						// get extra information about file
						fileExtension = res.name.split('.').pop();
						fileType = res.type;
						fileSize = res.size;

						this.logger.info(
							'File service - post files - File Information',
							res,
							fileType,
							fileExtension,
							fileSize
						);

						subscriber.next({
							type: uploadEventType.fileInfo,
							res,
							fileType,
							fileExtension,
							fileSize,
						});

						// add the file to the FromDate
						sendFile.set('', res, fileName + '.' + fileExtension);

						// this checks if the allowed files array is empty and if it is empty then run the function to populate the accepted type
						this.getAcceptedFileTypesAndSize().then((res) => {
								// this checks if the file is an accepted file type before tying to upload the file
								if (this.allowedFileTypes.some((e) => e.fileExt === fileExtension) && this.allowedFileTypes.some((e) => e.fileType === fileType?.toLocaleLowerCase())) {
									let tempURLString = this.urlStringCreatorForFileAPI(sectionType,passedId,folderName);
									//check we will be using the member bulkUpload or the normal upload
									if(sectionType === 'member'){
										this.logger.log('uploading member bulk upload');
										let memberUrl = this.globalsService.baseUrl + `/dyn/import-members`;
										this.http.post<any>(memberUrl, sendFile).subscribe({
											next: (results:any) => {
												if (results?.message === 'Successfully uploaded members') {
													this.popupHelper.showToast('File uploaded successfully', 'success');
												} 
												else {
													this.popupHelper.showToast('Failed to upload file', 'danger');
												}
											},
											error: (error) => {
												this.popupHelper.showToast('Failed to upload file', 'danger');
											},
										});
									}
									else{
										this.http.post<any>(this.globalsService.baseUrl + `/stat/file-upload${tempURLString}`, sendFile,
											{
												reportProgress: true,
												observe: 'events',
											}
										)
										.subscribe({
											next: (event: any) => {
												if (event.type === HttpEventType.UploadProgress) {
													subscriber.next({
														type: uploadEventType.fileUploadProgress,
														progress: event.loaded / event.total,
													});
												} else if (event.type === HttpEventType.Response) {
													if (event.body.results[0].error) {
														this.popupHelper.showToast(event.body.results[0].error,'danger'
														);
														subscriber.error(event.body.results[0].error);
													}
													// if success then return results
													subscriber.next({
														type: uploadEventType.fileUploadComplete,
														...event.body.results[0],
														fileOrImage,
													});
													subscriber.complete();
												}
											},
											error: (error) => {
												this.logger.info('File upload failed', error);
												subscriber.error(error);
											},
										});
									}
									
								} else if (fileSize > maxFileSize) {
									this.popupHelper.showToast(
										'Failed upload file (' +
											fileName +
											'.' +
											fileExtension +
											') as file is too large.',
										'danger'
									);
									throw new Error(
										'File is too large. File size = ' + fileSize + '	Max file size= ' + maxFileSize
									);
								}

								// if the file type isn't accepted then show error
								else {
									this.popupHelper.showToast(
										'Failed upload file (' +
											fileName +
											'.' +
											fileExtension +
											") as file type isn't supported.",
										'danger'
									);
									throw new Error(
										'File format not supported. FileExt = ' +
											fileExtension +
											'	File Type = ' +
											fileType
									);
								}
							})
							.catch((error) => {
								this.logger.info('File upload failed', error);
								subscriber.error(error);
							});
					})
					.catch((error) => {
						this.logger.info('File upload failed', error);
						subscriber.error(error);
					});
			} catch (error) {
				this.logger.info('File upload failed', error);
				subscriber.error(error);
			}
		});
	}

	// this will delete the image from the server
	async deleteFile(fileName: string, sectionType: string, passedId: number = -1, folderName: string = '') {
		let tempURLString = this.urlStringCreatorForFileAPI(sectionType, passedId, folderName);

		try {
			let results = await lastValueFrom(
				this.http.delete<any>(
					this.globalsService.baseUrl + `/stat/file-delete${tempURLString}&fileName=${fileName}`
				)
			);

			// check if the image was successfully deleted
			return results;
		} catch (error) {
			this.popupHelper.showToast('Failed delete image', 'danger');
			throw error;
		}
	}
}
