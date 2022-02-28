import { Component, OnInit } from '@angular/core';
import { ModalController, LoadingController } from '@ionic/angular';
import { ApiService } from '@services/api.service';
import { StorageService } from 'app/core/services/storage.service';

@Component({
	selector: 'app-attachments-modal',
	templateUrl: './attachments-modal.page.html',
	styleUrls: ['./attachments-modal.page.scss'],
})
export class AttachmentsModalPage implements OnInit {
	constructor(
		public loadingController: LoadingController,
		public modalController: ModalController,
		private apiService: ApiService,
		private storageService: StorageService
	) {}

	ngOnInit() {}

	close() {
		this.modalController.dismiss();
	}

	async presentLoading() {
		const loading = await this.loadingController.create({
			message: 'Please wait...',
			duration: 2000,
		});
		await loading.present();
	}

	// Fetch base64 files from local storageService
	// Convert each file to blob
	// Convert each blob to file
	// Append each file to formData
	// Post formData & close modal with result
	async done() {
		this.presentLoading();
		var formData = new FormData();
		let files: any = await this.storageService.get('files');

		files.forEach((file) => {
			var fileURL = file.data;
			// Split the base64 string in data and contentType
			var block = fileURL.split(';');
			// Get the content type of the image
			var contentType = block[0].split(':')[1];
			// Get the real base64 content of the file
			var realData = block[1].split(',')[1];
			// Convert it to a blob to upload
			var blob = this.b64toBlob(realData, contentType, 512);
			const result = new File([blob], file.name, { type: file.ext });
			formData.append('', result);
		});

		// Post formData
		this.apiService.addFiles(formData).subscribe(
			(res) => {
				// Clear files from storageService
				this.storageService.remove('files').then(() => {
					// Close modal with API response
					this.modalController.dismiss(res);
					this.loadingController.dismiss();
				});
			},
			(err) => {
				this.loadingController.dismiss();
				console.log(err);
			}
		);
	}

	b64toBlob(b64Data, contentType, sliceSize) {
		contentType = contentType || '';
		sliceSize = sliceSize || 512;

		var byteCharacters = atob(b64Data);
		var byteArrays = [];

		for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
			var slice = byteCharacters.slice(offset, offset + sliceSize);

			var byteNumbers = new Array(slice.length);
			for (var i = 0; i < slice.length; i++) {
				byteNumbers[i] = slice.charCodeAt(i);
			}

			var byteArray = new Uint8Array(byteNumbers);

			byteArrays.push(byteArray);
		}

		var blob = new Blob(byteArrays, { type: contentType });
		return blob;
	}
}
