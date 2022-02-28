import { Component, ElementRef, OnInit, ViewChild, Input, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActionSheetController, PopoverController } from '@ionic/angular';
import { ApiService } from '@services/api.service';
import { GlobalsService } from '@services/globals.service';
import { CustomFileUploads } from '@utils/fileUploads';
import { PopupHelper } from '@utils/popup-helper';
import { Validations } from '@utils/validations';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';

@Component({
	selector: 'app-public-profile',
	templateUrl: './public-profile.component.html',
	styleUrls: ['./public-profile.component.scss'],
})
export class PublicProfileComponent implements OnInit {
	@ViewChild('imageChooser') filePickerRef: ElementRef<HTMLInputElement>;
	@Input() reloadPageData: boolean;

	userBio: any;

	userProfile = {
		myphoto: '',
	};

	customFileUploads: CustomFileUploads = new CustomFileUploads();

	publicInfoForm: FormGroup;
	chosenPic: any;

	showCrop = false;
	cropImageInput: any;
	cropImageOutput: any;

	constructor(
		private apiService: ApiService,
		private _api: ApiGatewayService,
		private popoverController: PopoverController,
		private globalsService: GlobalsService,
		private actionSheetController: ActionSheetController,
		private popupHelper: PopupHelper,
		private formBuilder: FormBuilder
	) {
		this.publicInfoForm = this.formBuilder.group({
			tagline: ['', Validators.maxLength(75)],
			bio: ['', Validators.maxLength(300)],
		});
	}

	async ngOnInit() {
		await this.getBio();
		this.userProfile.myphoto = '';
		this.updateForm();
	}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
		}
	}

	async getBio() {
		this.userBio = await this.apiService.getBio(this.globalsService.configData.userId);

		await this._api.getProfilePic().subscribe((res) => {
			this.createImageFromBlob(res);
		});
	}

	updateForm() {
		this.publicInfoForm.patchValue({
			tagline: this.userBio.user.tagline,
			bio: this.userBio.user.bio,
		});
	}

	createImageFromBlob(image: Blob) {
		let reader = new FileReader();
		reader.addEventListener(
			'load',
			() => {
				this.userProfile.myphoto =
					'data:image/jpg;base64' + reader.result.toString().substring(reader.result.toString().indexOf(','));
			},
			false
		);

		if (image) {
			reader.readAsDataURL(image);
		}
	}

	async saveBio() {
		let result: any = await this.apiService.postBio(
			this.globalsService.configData.userId,
			this.publicInfoForm.value
		);

		if (result.result[0])
			this.popupHelper.showAlert('Public Profile', 'Public Profile has been updated successfully');
		else this.popupHelper.showError('Could not update, please try again.');
	}

	async presentActionSheet() {
		const actionSheet = await this.actionSheetController.create({
			mode: 'ios',
			header: 'Image Source',
			buttons: [
				{
					text: 'Camera',
					icon: 'camera',
					handler: () => {
						this.customFileUploads.takePicture('CAMERA');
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

	async onChooseFile(event: Event) {
		const file = (event.target as HTMLInputElement).files[0];
		const reader = new FileReader();
		reader.onload = (res) => {
			if (file.type.includes('image')) {
				this.showCrop = true;
				this.cropImageInput = reader.result.toString();
			} else {
				this.chosenPic = { type: 'file', data: file, name: file.name, ext: file.type };
				this.saveImage();
			}
		};
		reader.readAsDataURL(file);
	}

	imageCropped(event: ImageCroppedEvent) {
		this.cropImageOutput = event.base64;
	}

	CancelCrop() {
		this.showCrop = false;
	}

	async SaveCrop() {
		this.showCrop = false;
		const name = new Date().valueOf() + '.jpg';
		this.chosenPic = await { type: 'file', data: this.cropImageOutput, name: name, ext: 'image/jpg' };
		await this.customFileUploads.base64UrltoFile(this.chosenPic.data, name).then((file) => {
			this.chosenPic.data = file;
		});
		return this.saveImage();
	}

	saveImage() {
		if (this.chosenPic != undefined) {
			//   this.popupHelper.showLoading('Uploading...');
			var data = new FormData();
			data.append('', this.chosenPic.data);
			console.log(data);
			fetch(this.globalsService.baseUrl + '/stat/profilepics', {
				method: 'POST',
				headers: {
					'x-access-token': this.globalsService.configData.tokenKey,
				},
				body: data,
			})
				.then((res) => {
					// res.json()
					console.log(res);
					if (res.status === 200) {
						this.popupHelper.showAlert('Profile picture', 'Picture has been uploaded successfully');
						// this.popupHelper.dismissLoading();
						this.getBio();
					} else {
						// this.popupHelper.dismissLoading();
						this.popupHelper.showError('Could not upload files, please try again.');
					}
				})
				.catch((err) => {
					//   this.popupHelper.dismissLoading();
					this.popupHelper.showError('Could not upload files, please try again.');
				});
		}
	}

	async viewBio() {
		const popover = await this.popoverController.create({
			component: UserBioComponent,
			componentProps: { user: this.userBio.user, buttons: { message: false, call: false, book: false } },
			cssClass: 'popover-width-large',
			translucent: true,
		});

		await popover.present();
	}
}
