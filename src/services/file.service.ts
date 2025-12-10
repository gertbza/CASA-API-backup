import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import imageCompression from 'browser-image-compression';
import { PopupHelper } from '@utils/popup-helper';
import { Injectable } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom, Observable, tap } from 'rxjs';
import { saveAs as fileDownloader } from 'file-saver';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { FileOpener } from '@capacitor-community/file-opener';

export const enum uploadEventType {
	fileInfo = 0,
	fileUploadProgress = 1,
	fileUploadComplete = 2,
}

export interface fileSizeAndType {
	id: number;
	fileExt: string;
	fileType: string;
	maxSizeKb: number;
}

@Injectable({
	providedIn: 'root',
})
export class FileService {
	allowedFileTypes: fileSizeAndType[] = [];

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
	dataURItoBlob(dataURI: string, mimeType: string = '') {
		let base64 = dataURI;

		// Check if the input is a Data URL
		if (base64.startsWith('data:')) {
			const parts = base64.split(',');
			base64 = parts[1];
			mimeType = parts[0].split(':')[1].split(';')[0];
		} else if (!mimeType) {
			throw new Error('MIME type must be provided when using a plain base64 string');
		}

		// Decode base64 string
		const binaryString = atob(base64);

		// Create an array buffer of the right size
		const arrayBuffer = new ArrayBuffer(binaryString.length);

		// Create a uint8 array view on the array buffer
		const uint8Array = new Uint8Array(arrayBuffer);

		// Populate the uint8 array with the decoded base64
		for (let i = 0; i < binaryString.length; i++) {
			uint8Array[i] = binaryString.charCodeAt(i);
		}

		// Create a blob from the uint8 array
		return new Blob([uint8Array], { type: mimeType });
	}

	// converts blob to base 64 for when the image is received from the server
	blobToBase64(blob: Blob | File): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onloadend = () => {
				if (typeof reader.result === 'string') {
					resolve(reader.result);
				} else {
					reject(new Error('Expected a string result'));
				}
			};
			reader.onerror = () => {
				reject(new Error('Failed to convert blob to base64'));
			};
			reader.readAsDataURL(blob);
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
			} else if (sectionType == 'user') {
				tempURLString += `&userId=${passedId}`;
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
					this.http.get<{ filetypes: fileSizeAndType }>(this.globalsService.baseUrl + '/stat/filetypes')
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
		let tempURLString = this.urlStringCreatorForFileAPI(sectionType, passedId, folderName);

		try {
			// let results = await this.http
			let { fileList } = await lastValueFrom(
				this.http.get<any>(this.globalsService.baseUrl + `/dyn/file-list${tempURLString}`)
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
		folderName: string = '',
		options?: { notify?: boolean; getCacheImages?: boolean }
	) {
		options = {
			notify: false,
			getCacheImages: false,
			...options,
		};

		let base64Image: any;

		let tempURLString = this.urlStringCreatorForFileAPI(sectionType, passedId, folderName);

		// to bea ble to choose if the images should be cached
		let cacheString = 'dyn';
		if (options.getCacheImages) cacheString = 'stat';

		let popover: HTMLIonToastElement;
		if (options?.notify) {
			popover = await this.popupHelper.showToast('Downloading file...', 'success', { duration: 0 });
		}

		try {
			let results: any = await lastValueFrom(
				this.http
					.get<any>(this.globalsService.baseUrl + `/${cacheString}/file-download${tempURLString}`, {
						reportProgress: true,
						observe: 'events',
						responseType: 'blob' as 'json',
						params: {
							fileName: fileName,
						},
					})
					.pipe(
						// this will check if the file is an image and if it is then it will compress the image
						tap(async (event) => {
							if (event.type === HttpEventType.DownloadProgress) {
								this.logger.info('File download progress', event.loaded / event.total);
							} else if (event.type === HttpEventType.Response) {
								this.logger.info('File download complete', event);
							}
						})
					)
			);

			popover?.dismiss();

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
			popover?.dismiss();
			let errorMessage = null;
			console.log(error);

			try {
				// this is needed as the message was converted to type blob because of "responseType: 'blob' as 'json',"
				errorMessage = JSON.parse(await error.error.text());
			} catch (e) {
				this.logger.error('file.service - getFile failed to parse error message', e);
				throw error;
			}
			if (errorMessage?.message !== 'File does not exist') {
				this.logger.error('file.service - getFile failed to get file', error);
				throw error;
			}
		}
	}

	// this will post a base64 string of an image to the server. it first converts the string to blob/file then it stored in a formdata variable to be sent
	postFile(
		fileOrImage: File | String,
		fileName: string,
		sectionType: string,
		passedId: number = -1,
		folderName: string = '',
		customURL: string = ''
	): Observable<any> {
		return new Observable((subscriber) => {
			try {
				let sendFile = new FormData();
				let tempFile: File;
				let fileType = '';
				let fileExtension = '';
				let fileSize = 0;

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
						this.getAcceptedFileTypesAndSize()
							.then((res) => {
								// this checks if the file is an accepted file type before tying to upload the file
								if (
									this.allowedFileTypes.some((e) => e.fileExt === fileExtension) &&
									this.allowedFileTypes.some((e) => e.fileType === fileType?.toLocaleLowerCase())
								) {
									// check file size
									let maxFileSize =
										res.find(
											(e) =>
												e.fileExt === fileExtension &&
												e.fileType === fileType?.toLocaleLowerCase()
										).maxSizeKb * 1024;

									if (fileSize > maxFileSize) {
										this.popupHelper.showToast(
											'Failed upload file (' +
												fileName +
												'.' +
												fileExtension +
												') as file is too large.',
											'danger'
										);
										throw new Error(
											'File is too large. File size = ' +
												fileSize +
												'	Max file size= ' +
												maxFileSize
										);
									}

									let URL = this.globalsService.baseUrl;
									if (customURL) {
										URL += customURL;
									} else {
										URL +=
											'/stat/file-upload' +
											this.urlStringCreatorForFileAPI(sectionType, passedId, folderName);
									}

									this.http
										.post<any>(URL, sendFile, {
											reportProgress: true,
											observe: 'events',
										})
										.subscribe({
											next: (event: any) => {
												if (event.type === HttpEventType.UploadProgress) {
													subscriber.next({
														type: uploadEventType.fileUploadProgress,
														progress: event.loaded / event.total,
													});
												} else if (event.type === HttpEventType.Response) {
													//  return results
													subscriber.next({
														type: uploadEventType.fileUploadComplete,
														response: event.body,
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
				this.http.delete<any>(this.globalsService.baseUrl + `/stat/file-delete${tempURLString}`, {
					params: {
						fileName: fileName,
					},
				})
			);

			// check if the image was successfully deleted
			return results;
		} catch (error) {
			this.popupHelper.showToast('Failed delete image', 'danger');
			throw error;
		}
	}

	//  this will compress the image
	async checkIfImageNeedsCompressFile(
		image: File,
		maxSize: number = 500,
		maxWidthOrHeight: number = 1536
	): Promise<File> {
		const options = {
			maxSizeMB: maxSize / 1024 / 1024,
			maxWidthOrHeight: maxWidthOrHeight,
			useWebWorker: true,
		};

		if (image.size >= maxSize && this.checkIfFileIsImage(image)) {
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
		maxSize: number = 500,
		maxWidthOrHeight: number = 2048
	): Promise<string> {
		const options = {
			maxSizeMB: maxSize / 1024 / 1024,
			maxWidthOrHeight: maxWidthOrHeight,
			useWebWorker: true,
		};

		try {
			if (image.length * (3 / 4) - 1 >= maxSize && this.checkIfFileIsImage(image)) {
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

	// check if file is an image
	checkIfFileIsImage(file: File | string): boolean {
		if (typeof file === 'string') {
			return file?.startsWith('data:image/') ?? false;
		} else return file?.type?.startsWith('image/') ?? false;
	}

	async downloadFile(file: File | string | Blob, fileName: string): Promise<void> {
		// Check if running on a web browser
		if (Capacitor.isNativePlatform()) {
			this.downloadForNative(file, fileName);
		} else {
			this.downloadForWeb(file, fileName);
		}
	}

	downloadForWeb(file: File | string | Blob, fileName: string): void {
		if (typeof file === 'string') {
			// file = this.dataURItoBlob(file);
		}

		// this will start a download of the file
		fileDownloader(file, fileName);
	}

	async downloadForNative(file: File | string | Blob, fileName: string): Promise<void> {
		if (typeof file !== 'string') {
			file = (await this.blobToBase64(file)).split(',')[1];
		}

		try {
			// Check if file exists and generate unique filename if needed
			let finalFileName = fileName;
			let counter = 1;
			const fileNameParts = fileName.split('.');
			const extension = fileNameParts.length > 1 ? fileNameParts.pop() : '';
			const baseName = fileNameParts.join('.');

			while (true) {
				try {
					await Filesystem.stat({
						path: finalFileName,
						directory: Directory.Documents,
					});
					// File exists, try next counter
					finalFileName = extension ? `${baseName} (${counter}).${extension}` : `${baseName} (${counter})`;
					counter++;
				} catch {
					// File doesn't exist, we can use this filename
					break;
				}
			}

			const savedFile = await Filesystem.writeFile({
				path: finalFileName,
				data: file,
				directory: Directory.Documents,
			});

			this.popupHelper.showToast('File downloaded successfully', 'success', {
				buttons: [
					{
						text: 'Ok',
						role: 'cancel',
					},
					{
						text: 'Open',
						handler: async () => {
							try {
								await FileOpener.open({
									filePath: savedFile.uri,
								});
							} catch (error) {
								this.logger.error('Error opening file ' + error);
								this.popupHelper.showToast('Error opening file, check documents', 'danger');
							}
						},
					},
				],
			});
		} catch (error) {
			this.logger.error('Error save file ' + error);
			this.popupHelper.showToast('Error saving file, please check permissions', 'danger');
		}
	}
}
