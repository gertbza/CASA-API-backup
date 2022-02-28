import { Plugins } from '@capacitor/core';
import { CameraResultType, CameraSource, CameraPhoto } from '@capacitor/camera';

export class CustomFileUploads {
	public photo: Photo;
	public testImg: string;

	constructor() {}
	async takePicture(type: string) {
		const image = await Plugins.Camera.getPhoto({
			quality: 100,
			allowEditing: true,
			resultType: CameraResultType.Uri,
			source: CameraSource.Camera,
		});

		this.testImg = image.webPath;
	}

	base64UrltoFile(url, filename, mimeType?) {
		mimeType = mimeType || (url.match(/^data:([^;]+);/) || '')[1];
		return fetch(url)
			.then(function (res) {
				return res.arrayBuffer();
			})
			.then(function (buf) {
				return new File([buf], filename, { type: mimeType });
			});
	}

	truncateFileName(input) {
		if (!input) return;

		if (input.length > 30) return input.substring(0, 30) + '...';
		else return input;
	}

	/**
	 *
	 * @param event event by receiver, choose file component
	 * @param apiData an object containing fields apiURL and api tokenKey
	 * @param popUp popup object for displaying messages to the user
	 */
	onChooseFile(event: Event, apiData: any, popUp?: any) {
		const file = (event.target as HTMLInputElement).files[0];
		const reader = new FileReader();
		reader.onload = (res) => {
			// Push each image into array
			if (file.type.includes('image')) {
				// this.showCrop = true;
				// this.cropImageInput = reader.result.toString()
			}
			let chosenDocs = { type: 'file', data: file, name: file.name, ext: file.type };
			var data = new FormData();
			data.append('', chosenDocs.data);
			fetch(apiData.apiURL + '/stat/profile-docs', {
				method: 'POST',
				headers: {
					'x-access-token': apiData.tokenKey,
				},
				body: data,
			})
				.then((res) => {
					popUp.showAlert('File Upload', 'Your document was uploaded successfully.');
				})
				.catch((err) => {
					popUp.showError('Something went wrong, please try again.');
				});
		};
		reader.readAsDataURL(file);
	}
}

export interface Photo {
	filepath: string;
	webviewPath: string;
}
