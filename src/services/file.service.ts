import { imageObj } from './../app/components/image-display/image-display.component';
import { map } from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';
import { PopupHelper } from '@utils/popup-helper';
import { Injectable } from '@angular/core';
import { HttpClient, HttpBackend, HttpEventType, HttpHeaders } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { NGXLogger } from 'ngx-logger';
import { formatDate } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
	providedIn: 'root',
})
export class FileService {
	private httpClientInterceptorBypass: HttpClient;

	uploadProgress = new BehaviorSubject(0);
	downloadProgress = new BehaviorSubject(0);

	url = this.globalsService.baseUrl;
	urlImage = this.globalsService.baseFileURL;
	allowedFileTypes = [];

	// urlImage = this.globalsService.baseUrl.replace('/dev', '');

	options = {				
		headers: {
		'Content-Type': 'application/json',
		'x-access-token': this.globalsService.configData.tokenKey,
		}
	};

	optionsImage = {
		reportProgress: true,
		observe: 'events',
		headers: {
			// had an issue where the interceptor was add a content-type to that had to be commented out for this to work.
			// if the context type bellow was used then there was an error with the boundary not being set. wasn't able to solve this
			// 'Content-Type': 'multipart/form-data; boundary=xxxxxxxxxxxxxxxxxxxxxx',
			'x-access-token': this.globalsService.configData.tokenKey,
		}
	};
	
	optionsImageSend: object = {
		reportProgress: true,
		observe: 'events',
		// responseType: 'blob' as 'json',
		// had a problem with (responseType: 'blob') not working but changing it to (responseType: 'blob' as 'json') work or declaring teh options and object (https://github.com/angular/angular/issues/18586)
		headers: {
			'x-access-token': this.globalsService.configData.tokenKey,
		}
	};

	optionsImageReceive: object = {
		reportProgress: true,
		observe: 'events',
		responseType: 'blob',

		// had a problem with (responseType: 'blob') not working but changing it to (responseType: 'blob' as 'json') work or declaring teh options and object (https://github.com/angular/angular/issues/18586)

		headers: new HttpHeaders({
			// 'Cache-Control': 'no-cache',
			// Host: 'sambra-app.co.za',
			'x-access-token': this.globalsService.configData.tokenKey,
		}),
	};

	constructor(
		private logger: NGXLogger,
		private http: HttpClient,
		private globalsService: GlobalsService,
		private popupHelper: PopupHelper,
		private domSanitizer: DomSanitizer,
		httpBackend: HttpBackend
	) {
		// used to bypass the http interceptor
		this.httpClientInterceptorBypass = new HttpClient(httpBackend); //TODO this bypass the interceptor to get upload progress look at improving the interceptor

		// this was done because the tokenkey wasn't available when the page renderers to this will update to token when the global is updated
		this.globalsService.globalsChanged.subscribe((data) => {
			this.options = {
				headers: {
					'Content-Type': 'application/json',
					'x-access-token': this.globalsService.configData.tokenKey,
				},
			};

			this.optionsImage = {
				reportProgress: true,
				observe: 'events',
				headers: {
					// had an issue where the interceptor was add a content-type to that had to be commented out for this to work.
					// if the context type bellow was used then there was an error with the boundary not being set. wasn't able to solve this
					// 'Content-Type': 'multipart/form-data; boundary=xxxxxxxxxxxxxxxxxxxxxx',
					'x-access-token': this.globalsService.configData.tokenKey,
				},
			};
			this.optionsImageSend = {
				reportProgress: true,
				observe: 'events',
				// responseType: 'blob' as 'json',
				// had a problem with (responseType: 'blob') not working but changing it to (responseType: 'blob' as 'json') work or declaring teh options and object (https://github.com/angular/angular/issues/18586)
				headers: {
					'x-access-token': this.globalsService.configData.tokenKey,
				},
			};
			this.optionsImageReceive = {
				reportProgress: true,
				observe: 'events',
				responseType: 'blob',

				// had a problem with (responseType: 'blob') not working but changing it to (responseType: 'blob' as 'json') work or declaring teh options and object (https://github.com/angular/angular/issues/18586)

				headers: new HttpHeaders({
					// 'Cache-Control': 'no-cache',
					// Host: 'sambra-app.co.za',
					'x-access-token': this.globalsService.configData.tokenKey,
				}),
			};
		});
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

	// this return the image list from the server if there is ss specific error of no director then it will return true so the image downloads can be skipped in the survey-tab component
	async getFileList(sectionType: string, folderName: string = '', passedId: number = -1) {
		let tempURLString = '';
		// if it requires a folder the add to the URL String
		this.logger.log('getFileList');
		if (folderName !== '') {
			tempURLString = `&folder=${folderName}`;
		}

		if (sectionType === 'accident') {
			// if it is for the accident report then adjust the URL
			if (passedId !== -1) {
				tempURLString += `&accidentReportId=${passedId}`;
			}
		} else if (sectionType === 'user') {
			if (passedId !== -1) {
				tempURLString += `&userId=${passedId}`;
			}
		} else if (sectionType === 'blog') {
			if (passedId !== -1) {
				tempURLString += `&blogId=${passedId}`;
			}
		} else if (sectionType === 'special') {
			if (passedId !== -1) {
				tempURLString += `&specialId=${passedId}`;
			}
		} else if (sectionType === 'mbr') {
			if (passedId !== -1) {
				tempURLString += `&mbrId=${passedId}`;
			}
		} else if (sectionType === 'publicMbr') {
			if (passedId !== -1) {
				tempURLString += `&mbrId=${passedId}`;
			}
		}
		// this.logger.log(this.urlImage + `/stat/file-list?type=${sectionType}${tempURLString}`);
		try {
			let results = await this.http
				// let results: any = await this.httpClientInterceptorBypass
				.get<any>(this.urlImage + `/stat/file-list?type=${sectionType}${tempURLString}`, this.options)
				.toPromise();
			this.logger.log('results');
			// this adds the icon location to the icon names for easy displaying of file list
			let tempFileList = [];
			for (const item of results.fileList) {
				let tempIconString = '';

				if (item.split('.').pop() === 'xls' || item.split('.').pop() === 'xlsx') {
					tempIconString = '/assets/icons/excel.jpeg';
				} else if (item.split('.').pop() === 'pdf') {
					tempIconString = '/assets/icons/pdf.jpeg';
				} else if (item.split('.').pop() === 'doc' || item.split('.').pop() === 'docx') {
					tempIconString = '/assets/icons/word.jpeg';
				} else if (item.split('.').pop() === 'ppt' || item.split('.').pop() === 'pptx') {
					tempIconString = '/assets/icons/power-point.jpeg';
				} else if (
					item.split('.').pop() === 'jpg' ||
					item.split('.').pop() === 'jpeg' ||
					item.split('.').pop() === 'png'
				) {
					tempIconString = '/assets/icons/image.svg';
				} else if (item.split('.').pop() === 'mpp') {
					tempIconString = '/assets/icons/file.jpeg';
				} else if (item.split('.').pop() === 'tst') {
					tempIconString = '/assets/icons/file.jpeg';
				} else {
					tempIconString = '/assets/icons/file.jpeg';
				}
				tempFileList.push({
					icon: tempIconString,
					name: item,
				});
			}
			this.logger.log('Return tempFileList');
			return tempFileList;
		} catch (error) {
			//when first opened modal this is executed
			this.logger.log('Return catch');
			this.logger.log(error);
			if (error.error.message.search("no such file or directory") > -1) { //Folder does not exist
				this.logger.log("IF");
				return [];
			}
			this.popupHelper.showToast('Failed to get file list', 'danger');
			throw error;
			

		}
	}

	// this return the a list of allowed file types
	async getAcceptedFileTypes() {
		//Sometimes when going into the app the options is unpopulated and this function is called; however there is an api key at that time therefore this code will hold
		if(Object.keys(this.options).length === 0) {
			this.options = {
				headers: {
					'Content-Type': 'application/json',
					'x-access-token': this.globalsService.configData.tokenKey,
				},
			};
		}

		try {
			// let results = await this.http
			let results: any = await this.httpClientInterceptorBypass
				.get<any>(this.urlImage + '/stat/filetypes', this.options)
				.toPromise();
			this.allowedFileTypes = results.filetypes;
			return results.filetypes;
		} catch (error) {
			// this.logger.log(error);
			this.logger.log('Mark 06');
			// this.logger.log(this.options);
			// this.logger.log(this.globalsService.configData.tokenKey);
			throw error;
		}
	}

	async postLogo(logo, name = 'Logo') {
		let sendFile = new FormData();
		let fileType = '';
		let fileExtension = '';
		let fileSize = 0;
		let maxFileSize = 500000;
		const options = {
			headers: {
				// 'Content-Type': 'multipart/form-data',
				'x-access-token': this.globalsService.configData.tokenKey,
			},
		};
		this.logger.log('Posting Logo', logo);

		// if the passed data is in a string format then run this
		if (typeof logo === 'string') {
			// get image string and get image type
			let tempString = logo.split(';base64,');
			fileType = tempString[0].split(':')[1];
			fileExtension = fileType.split('/')[1];
		
			if (fileExtension === 'jpeg') fileExtension = 'jpg'; //TODO file extension .jpeg is give an error but should be working so for now changing it to .jpg works
		
			// convert from string to blob
			const imageBlob = this.dataURItoBlob(tempString[1], fileType);
			// get file size
			fileSize = imageBlob.size;
			// add the file to the FromDate
			sendFile.set('', imageBlob, name + '.' + fileExtension);
		}
		//posting logo
		// var fd = new FormData();
		// fd.append('', logo);
		this.logger.log('Form Data', sendFile);

		try {
			this.logger.log('TRY');
			let results = await this.httpClientInterceptorBypass.post<any>(this.globalsService.baseUrl + '/stat/file-upload', sendFile, options).toPromise();
			this.logger.log('Mark LOGO', results);

			//succesfull postages
			if (results.results[0].message === "Success") {
				this.popupHelper.showToast('Successfully updated Logo', 'success');
				return 'updated';
			} else {
				this.popupHelper.showToast('Successfully saved Logo', 'success');
				return 'saved';
			}
		} catch (error) {
			this.logger.log('ERROR', error);
			this.popupHelper.showToast('Failed to submit Logo', 'danger');
			throw error;
		}
		
	}

	// this will post a base64 string of an image to the server. it first converts the string to blob/file then it stored in a formdata variable to be sent
	async postFile(
		fileOrImage: File | String,
		fileName: string,
		sectionType: string,
		folderName: string = '',
		passedId: number = -1,
		passedObject?: imageObj
	) {
		let sendFile = new FormData();
		let fileType = '';
		let fileExtension = '';
		let fileSize = 0;
		let maxFileSize = 500000;

		// if the passed data is in a string format then run this
		if (typeof fileOrImage === 'string') {
			// get image string and get image type
			let tempString = fileOrImage.split(';base64,');
			fileType = tempString[0].split(':')[1];
			fileExtension = fileType.split('/')[1];

			if (fileExtension === 'jpeg') fileExtension = 'jpg'; //TODO file extension .jpeg is give an error but should be working so for now changing it to .jpg works

			// convert from string to blob
			const imageBlob = this.dataURItoBlob(tempString[1], fileType);
			// get file size
			fileSize = imageBlob.size;
			// add the file to the FromDate
			sendFile.set('', imageBlob, fileName + '.' + fileExtension);
		}
		// if the passed data os a file then run this
		else if (fileOrImage instanceof File) {
			fileExtension = fileOrImage.name.split('.').pop();
			fileType = fileOrImage.type;
			fileSize = fileOrImage.size;
			// add the file to the FromDate
			sendFile.set('', fileOrImage, fileName + '.' + fileExtension);
		}

		// this checks if the allowed files array is empty and if it is empty then run the function to populate the accepted type
		if (this.allowedFileTypes.length === 0) {
			await this.getAcceptedFileTypes();
		}
		// this checks if the file is an accepted file type before tying to upload the file
		if (
			this.allowedFileTypes.some((e) => e.fileExt === fileExtension) &&
			this.allowedFileTypes.some((e) => e.fileType === fileType) &&
			fileSize <= maxFileSize
		) {
			let tempURLString = '';
			// if it requires a folder the add to the URL String
			if (folderName !== '') {
				tempURLString = `&folder=${folderName}`;
			}

			if (sectionType === 'accident') {
				// if it is for the accident report then adjust the URL
				if (passedId !== -1) {
					tempURLString += `&accidentReportId=${passedId}`;
				}
			} else if (sectionType === 'user') {
				if (passedId !== -1) {
					tempURLString += `&userId=${passedId}`;
				}
			} else if (sectionType === 'blog') {
				if (passedId !== -1) {
					tempURLString += `&blogId=${passedId}`;
				}
			} else if (sectionType === 'special') {
				if (passedId !== -1) {
					tempURLString += `&specialId=${passedId}`;
				}
			} else if (sectionType === 'mbr') {
				if (passedId !== -1) {
					tempURLString += `&mbrId=${passedId}`;
				}
			} else if (sectionType === 'publicMbr') {
				if (passedId !== -1) {
					tempURLString += `&mbrId=${passedId}`;
				}
			}

			try {
				this.logger.log(this.urlImage + `/stat/file-upload?type=${sectionType}${tempURLString}`);
				let results: any = await this.httpClientInterceptorBypass
					.post<any>(
						this.urlImage + `/stat/file-upload?type=${sectionType}${tempURLString}`,
						sendFile,
						this.optionsImageSend
					)
					.pipe(
						map((event) => {
							if (event.type === HttpEventType.UploadProgress) {
								this.uploadProgress.next(event.loaded / event.total);
							}

							return event;
						})
					)
					.toPromise();

				this.logger.log('File uploaded', results.body.results[0]);

				if (results.body.results[0].error) {
					this.popupHelper.showToast(results.body.results[0].error, 'danger');
				}

				// if success then return results
				return results.body.results[0];
			} catch (error) {
				if (passedObject) {
					passedObject.uploaded = false;
					passedObject.uploadError = true;
					passedObject.uploadProgress = 0;
				}

				this.popupHelper.showToast('Failed upload image', 'danger');
				throw error;
			}
		} else if (fileSize > maxFileSize) {
			this.logger.log('File upload failed. File size = ' + fileSize + '	Max file size= ' + maxFileSize);
			this.popupHelper.showToast(
				'Failed upload file (' + fileName + '.' + fileExtension + ') as file is too large.',
				'danger'
			);
			return {
				message: 'File format not supported',
			};
		}

		// if the file type isn't accepted then show error
		else {
			this.logger.log('File upload failed. FileExt = ' + fileExtension + '	File Type = ' + fileType);
			this.popupHelper.showToast(
				'Failed upload file (' + fileName + '.' + fileExtension + ") as file type isn't supported.",
				'danger'
			);
			return {
				message: 'File format not supported',
			};
		}
	}
	async getLogo() {
		try {
			// let result = await this.httpClientInterceptorBypass
			// // let results = await this.http
			// .get<any>(
			// 	this.globalsService.baseLogoURL + `/logos/c-2/Logo.png`,
			// 	// 'https://file-examples-com.github.io/uploads/2017/10/file_example_PNG_1MB.png',
			// 	// this.optionsImageReceive
			// ).pipe().toPromise();

			this.logger.log('NOTHIN ACTUALLY TRIED');
		}
		catch (err) {
			this.logger.log('MARK did not work')
		}

		// .subscribe((res) => {
		// 	this.logger.log('Mark RES', res);
		// 	return res.body
		// }, (err) => {
		// 	this.logger.log('Mark err', err);
		// 	return null;
		// });	

		// this.logger.log(results);
	}

	// this will get the image from the server in an xml type files but it is converted to a base64 string before sending the data back to the component
	async getFile(
		base64Output: boolean,
		fileName: string,
		sectionType: string,
		folderName: string = '',
		passedId: number = -1,
		imageFormat: string = ''
	) {
		let base64Image: any;

		let tempURLString = '';
		// if it requires a folder the add to the URL String
		if (folderName !== '') {
			tempURLString = `&folder=${folderName}`;
		}

		if (sectionType === 'accident') {
			// if it is for the accident report then adjust the URL
			if (passedId !== -1) {
				tempURLString += `&accidentReportId=${passedId}`;
			}
		} else if (sectionType === 'user') {
			if (passedId !== -1) {
				tempURLString += `&userId=${passedId}`;
			}
		} else if (sectionType === 'blog') {
			if (passedId !== -1) {
				tempURLString += `&blogId=${passedId}`;
			}
		} else if (sectionType === 'special') {
			if (passedId !== -1) {
				tempURLString += `&specialId=${passedId}`;
			}
		} else if (sectionType === 'mbr') {
			if (passedId !== -1) {
				tempURLString += `&mbrId=${passedId}`;
			}
		} else if (sectionType === 'publicMbr') {
			if (passedId !== -1) {
				tempURLString += `&mbrId=${passedId}`;
			}
		}

		try {
			let results = await this.httpClientInterceptorBypass
				// let results = await this.http
				.get<any>(
					this.urlImage + `/stat/file-download?type=${sectionType}${tempURLString}&fileName=${fileName}`,
					// 'https://file-examples-com.github.io/uploads/2017/10/file_example_PNG_1MB.png',
					this.optionsImageReceive
				)
				// .toPromise();
				.pipe(
					map((event) => {
						if (event.type === HttpEventType.DownloadProgress) {
							// this.downloadProgress.next(event.loaded / event.total);
							this.downloadProgress.next(event.loaded);
							// this.logger.log(event);
						}

						return event;
					})
				)
				.toPromise();

			// this checks if the allowed files array is empty and if it is empty then run the function to populate the accepted type
			if (this.allowedFileTypes.length === 0) {
				await this.getAcceptedFileTypes();
			}

			// set file type based on file name
			let fileExtension = fileName.split('.').pop();
			let index = this.allowedFileTypes.findIndex((item) => item.fileExt === fileExtension);
			if (index !== -1) {
				results.body = results.body.slice(0, results.body.size, this.allowedFileTypes[index].fileType);
			}

			// log info
			this.logger.log(
				this.urlImage + `/stat/file-download?type=${sectionType}${tempURLString}&fileName=${fileName}`,
				this.optionsImageReceive
			);
			this.logger.log('get file response', results.body);

			// return base64 string
			if (base64Output === true) {
				base64Image = this.domSanitizer.bypassSecurityTrustResourceUrl(
					String(await this.blobToBase64(results.body))
				);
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

	// this will delete the image from the server
	async deleteFile(
		fileName: string,
		sectionType: string,
		folderName: string = '',
		passedId: number = -1,
		imageFormat: string = ''
	) {
		let tempURLString = '';
		// if it requires a folder the add to the URL String
		if (folderName !== '') {
			tempURLString = `&folder=${folderName}`;
		}

		if (sectionType === 'accident') {
			// if it is for the accident report then adjust the URL
			if (passedId !== -1) {
				tempURLString += `&accidentReportId=${passedId}`;
			}
		} else if (sectionType === 'user') {
			if (passedId !== -1) {
				tempURLString += `&userId=${passedId}`;
			}
		} else if (sectionType === 'blog') {
			if (passedId !== -1) {
				tempURLString += `&blogId=${passedId}`;
			}
		} else if (sectionType === 'special') {
			if (passedId !== -1) {
				tempURLString += `&specialId=${passedId}`;
			}
		} else if (sectionType === 'mbr') {
			if (passedId !== -1) {
				tempURLString += `&mbrId=${passedId}`;
			}
		} else if (sectionType === 'publicMbr') {
			if (passedId !== -1) {
				tempURLString += `&mbrId=${passedId}`;
			}
		}

		try {
			let results = await this.http
				.delete<any>(
					this.urlImage + `/stat/file-delete?type=${sectionType}${tempURLString}&fileName=${fileName}`,
					this.options
				)
				.toPromise();

			// check if the image was successfully deleted
			return results;
		} catch (error) {
			this.popupHelper.showToast('Failed delete image', 'danger');
			throw error;
		}
	}
}
