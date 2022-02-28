import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Plugins } from '@capacitor/core';
import { CameraResultType, CameraSource, CameraPhoto } from '@capacitor/camera';
import { ActionSheetController, AlertController } from '@ionic/angular';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { ApiService } from '@services/api.service';
import { StorageService } from 'app/core/services/storage.service';

@Component({
	selector: 'app-camera',
	templateUrl: './camera.component.html',
	styleUrls: ['./camera.component.scss'],
})
export class CameraComponent implements OnInit {
	@ViewChild('imageChooser') filePickerRef: ElementRef<HTMLInputElement>;

	arrDocuments = [];
	showCrop = false;
	cropImageInput: any;
	cropImageOutput: any;

	allowdedFileExtentions = '';

	data: any;
	fileTypes: any = [];
	permittedFileTypes: any = [];

	constructor(
		public actionSheetController: ActionSheetController,
		private apiService: ApiService,
		public alertController: AlertController,
		private storageService: StorageService
	) {}

	ngOnInit() {
		this.apiService.getData('/stat/filetypes').subscribe((data) => {
			if (data === 'Error') {
				// error
			} else {
				this.fileTypes = data.filetypes;
				this.allowdedFileExtentions = this.getPermittedFileExtensions();
			}
		});
		// Clear File storageService history
		this.storageService.set('files', []);
	}

	// Get permitted file extensions into a comma seperated string to show client
	getPermittedFileExtensions() {
		var str = '';
		for (var i = 0; i < this.fileTypes.length; i++) {
			str = str + ', ' + this.fileTypes[i].fileExt;
		}
		str = str.substring(1);
		return str;
	}

	// Present Actionsheet prompt with options to take photo or choose from Gallery
	// Issue with Capictor only supporting camera not gallery on PWA
	// https://github.com/ionic-team/capacitor/issues/490

	async presentActionSheet() {
		const actionSheet = await this.actionSheetController.create({
			mode: 'ios',
			header: 'Image Source',
			buttons: [
				{
					text: 'Camera',
					icon: 'camera',
					handler: () => {
						this.takePicture('CAMERA');
					},
				},
				{
					text: 'Attachments',
					icon: 'attach-outline',
					handler: () => {
						this.filePickerRef.nativeElement.click();
					},
				},
			],
		});
		await actionSheet.present();
	}

	// Open Camera Option
	// Return Image as Base64 String

	async takePicture(type) {
		const image = await Plugins.Camera.getPhoto({
			quality: 100,
			allowEditing: true,
			resultType: CameraResultType.Uri,
			source: CameraSource.Camera,
		});

		const savedImageFile = await this.savePicture(image);
		this.showCrop = true;
		this.cropImageInput = savedImageFile;
	}

	private async savePicture(cameraPhoto: CameraPhoto) {
		// Convert photo to base64 format, required by Filesystem API to save
		const base64Data = await this.readAsBase64(cameraPhoto);

		return base64Data;
	}

	private async readAsBase64(cameraPhoto: CameraPhoto) {
		// Fetch the photo, read as a blob, then convert to base64 format
		const response = await fetch(cameraPhoto.webPath!);
		const blob = await response.blob();

		return (await this.convertBlobToBase64(blob)) as string;
	}

	convertBlobToBase64 = (blob: Blob) =>
		new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onerror = reject;
			reader.onload = () => {
				resolve(reader.result);
			};
			reader.readAsDataURL(blob);
		});

	// Check that file type is valid
	// To do: Fetch permitted types via API Call
	checkFileIsValid(type) {
		var isValidFileType = this.fileTypes.filter(function (item) {
			return item.fileType === type;
		});

		if (isValidFileType.length > 0) {
			return true;
		} else {
			return false;
		}
	}

	checkFileSizeisValid(file) {
		for (var i = 0; i < this.fileTypes.length; i++) {
			if (this.fileTypes[i].fileType === file.type) {
				if (file.size < (this.fileTypes[i].maxSizeKb + 1) * 1000) {
					return true;
				} else {
					this.fileSizeAlert(this.fileTypes[i].maxSizeKb);
					return false;
				}
			}
		}
	}

	// Alert user if file size is too large
	async fileSizeAlert(sizeLimit) {
		const alert = await this.alertController.create({
			cssClass: 'invalid',
			header: 'Max File Size',
			message: `Please note, files may not exceed ${sizeLimit}Kb in size`,
			buttons: ['OK'],
		});
		await alert.present();
	}

	// Alert user if file type is not permitted
	async fileTypeAlert() {
		const alert = await this.alertController.create({
			cssClass: 'invalid',
			header: 'File Type not Permitted',
			message:
				'<strong>Please note, only the following file types are allowed: </strong>' +
				this.allowdedFileExtentions,
			buttons: ['OK'],
		});
		await alert.present();
	}

	// File selector
	// To do: Error msg on incorrect file type
	onChooseFile(event: Event) {
		const file = (event.target as HTMLInputElement).files[0];

		const reader = new FileReader();

		// Alert user if not valid file
		if (!this.checkFileIsValid(file.type)) {
			return this.fileTypeAlert();
		}

		//Alert use for max size file
		if (!this.checkFileSizeisValid(file)) {
			return;
		}

		reader.onload = () => {
			// Push each image into array
			if (file.type.includes('image')) {
				this.showCrop = true;
				this.cropImageInput = reader.result.toString();
			} else {
				this.arrDocuments.push({
					type: 'file',
					data: reader.result.toString(),
					name: file.name,
					ext: file.type,
				});
				return this.savefiles();
			}
		};

		reader.readAsDataURL(file);
	}

	truncate(input) {
		if (input.length > 30) return input.substring(0, 30) + '...';
		else return input;
	}

	// Delete image from array
	async removeImage(id) {
		this.arrDocuments.splice(id, 1);
		return this.savefiles();
	}

	imageCropped(event: ImageCroppedEvent) {
		this.cropImageOutput = event.base64;
	}

	CancelCrop() {
		this.showCrop = false;
	}

	SaveCrop() {
		this.showCrop = false;
		const name = new Date().valueOf() + '.png';
		this.arrDocuments.push({ type: 'image', data: this.cropImageOutput, name: name, ext: 'image/png' });
		return this.savefiles();
	}

	savefiles() {
		return this.storageService.set('files', this.arrDocuments);
	}
}
