import { EventService } from '@services/event.service';
import { Subscription } from 'rxjs';
import { PopupHelper } from '@utils/popup-helper';
import { Component, OnInit, SimpleChanges, Input, ViewChild, ElementRef } from '@angular/core';
import { FileService, uploadEventType } from '@services/file.service';
import { saveAs as fileDownloader } from 'file-saver';
import { PopoverController } from '@ionic/angular';
import { AuthGuard } from '@guards/auth.guard';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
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
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;

	fileList: fileType[] = [];
	filesLoaded: boolean = false;
	filetype = 'eventUpload';
	eventId = null;
	popoverMode = false;
	error = false;
	allowedFileTypes = '';

	eventDetailsSub: Subscription;

	constructor(
		public fileService: FileService,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		public eventService: EventService,
		public authGuard: AuthGuard
	) {}

	ngOnInit() {
		this.eventDetailsSub = this.eventService.eventDetails.subscribe((eventDetails) => {
			if (eventDetails?.id) {
				this.eventId = eventDetails?.id;
				this.onPageLoad();
			}
		});
	}

	ngOnDestroy() {
		this.eventDetailsSub?.unsubscribe();
	}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.popoverMode = false;
			if (this.eventService.eventDetails.value?.id) {
				this.eventId = this.eventService.eventDetails.value.id;
				this.onPageLoad();
			}
		}
	}

	ionViewWillEnter() {
		this.onPageLoad();
	}

	async onPageLoad() {
		this.error = false;
		await this.reloadFileList().catch((error) => {
			this.filesLoaded = true;
			this.error = true;
			throw error;
		});

		this.allowedFileTypes =
			'.' + (await this.fileService.getAcceptedFileTypesAndSize()).map((obj) => obj.fileExt).join(', .');
		this.filesLoaded = true;
	}

	// ====================== file functions =========================

	async downloadFile(fileObj: fileType) {
		let tempFile = await this.fileService.getFile(false, fileObj.name, this.filetype, this.eventId);

		if(Capacitor.isNativePlatform()){
			try {
				await Filesystem.writeFile({
					path: fileObj.name,
					data: await this.convertBlobToBase64(tempFile) as string,
					directory: Directory.Documents,
					recursive: true
				});
				this.popupHelper.showFileToast('File saved to documents', 'success', fileObj.name);
			} catch (e) {
				this.popupHelper.showToast('Error saving file', 'danger');
				console.error('Unable to write file ', e);
			}
		}
		else{
			// this will start a download of the file
			fileDownloader(tempFile, fileObj.name);
		}
	}

	convertBlobToBase64 = (blob: Blob) => new Promise((resolve, reject) => {
		const reader = new FileReader;
		reader.onerror = reject;
		reader.onload = () => {
			resolve(reader.result);
		};
		reader.readAsDataURL(blob);
	});

	// this is used from uploading files selected but the user
	async saveFile(ev) {
		const files: Array<File> = ev.target.files;

		for (const item of files) {
			if (!this.fileList.some((obj) => obj.name === item.name)) {
				let tempObj: fileType = {
					name: item.name,
					uploaded: false,
					uploadProgress: 0,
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
		// upload image
		// let results: any = await lastValueFrom(
		this.fileService.postFile(file, file.name.replace(/\.[^/.]+$/, ''), this.filetype, this.eventId).subscribe({
			next: (results) => {
				if (results.type === uploadEventType.fileUploadProgress) {
					this.fileList[this.fileList.length - 1].uploadProgress = results.progress;
				} else if (results.type === uploadEventType.fileUploadComplete) {
					// unsubscribe from the variable
					if (results?.response?.results[0]?.message === 'Success') {
						this.fileList[this.fileList.length - 1].name = results?.response?.results[0]?.file;
						this.fileList[this.fileList.length - 1].uploaded = true;
					} else {
						if (results?.response?.results[0]?.error) {
							this.popupHelper.showToast(results?.response?.results[0]?.error, 'danger');
						} else {
							this.popupHelper.showToast('Failed to import file.', 'danger');
						}

						this.fileList.pop();
					}
				}
			},
			error: (error) => {
				console.log(error.toString());

				if (
					!(
						error?.toString()?.includes('File is too large') ||
						error?.toString()?.includes('File format not supported')
					)
				) {
					this.popupHelper.showToast('Failed to import file.', 'danger');
				}

				this.fileList.pop();
			},
		});
		// );
	}

	async reloadFileList() {
		// load files list and check for matches
		let tempFileList: string[] = await this.fileService.getFileList(this.filetype, this.eventId);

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

	closePopover() {
		this.popoverController.dismiss();
	}
}
