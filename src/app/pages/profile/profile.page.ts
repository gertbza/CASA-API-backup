import { ProfileService } from '@services/profile.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { UserBio } from '@models/user-bio.model';
import { ImageLibraryComponent } from '@pages/event-configuration/image-library/image-library.component';
import { ActionSheetController, ModalController } from '@ionic/angular';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { PopupHelper } from '@utils/popup-helper';
import { FileService } from '@services/file.service';
import { GlobalsService } from '@services/globals.service';

@Component({
	selector: 'app-profile',
	templateUrl: './profile.page.html',
	styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
	@ViewChild('imageChooserProfile') fileInputProfile: ElementRef<HTMLInputElement>;
	user: UserBio = {};
	userProfileForm: FormGroup;
	profileImage: string;

	constructor(
		public formBuilder: FormBuilder,
		private logger: LoggerService,
		private validatorsService: ValidatorsService,
		public profileService: ProfileService,
		private actionSheetController: ActionSheetController,
		private popupHelper: PopupHelper,
		private modalController: ModalController,
		private fileService: FileService,
		private pictureSketchHelper: PictureSketchHelper,
		private globalsService: GlobalsService
	) {
		this.userProfileForm = this.formBuilder.group({
			id: [null],
			title: [{ value: '', disabled: true }, [Validators.required]],
			fname: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			lname: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_NAME),
					Validators.maxLength(30),
					Validators.minLength(3),
				],
			],
			mobileNo: [
				{ value: '', disabled: true },
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_MOBILE),
					Validators.maxLength(15),
					Validators.minLength(10),
				],
			],
			councilRegistrationNo: [{ value: '', disabled: true }, [Validators.maxLength(20), Validators.required]],
			email: [
				{ value: '', disabled: true },
				[
					Validators.maxLength(50),
					Validators.pattern(this.validatorsService.REGEX_EMAIL),
					Validators.email,
					Validators.required,
				],
			],
		});
	}

	ngOnInit() {}

	async ionViewWillEnter() {
		// get user information

		let userInfo = await this.profileService.getMyProfileInfo();
		this.userProfileForm.patchValue(userInfo);
		// load user information on page load
		this.logger.log('My User Info', userInfo);
		//get profile image from server
		this.profileImage = await this.fileService.getFile(
			true,
			`userAvatar-${this.globalsService.configData.userId}.jpeg`,
			'user'
		);
		// this.profileImage = this.globalsService.azureDirectImageURL + `/user/userAvatar-${this.globalsService.configData.userId}.jpeg`; //TODO: change to actual profile image
	}

	async submit() {
		// this.logger.log(this.userProfileForm.value);
		// post the user information to the server
		await this.profileService.postUserDetails(this.userProfileForm.value);
	}

	// async onAvatarUpload() {
	// 	const modalController = await this.modalController.create({
	// 		component: ImageLibraryComponent,
	// 		// cssClass: customClass,
	// 		backdropDismiss: false,
	// 		componentProps: {
	// 			passedBlogId: 0,
	// 		},
	// 	});

	// 	await modalController.present().then((data) => {
	// 		console.log();
	// 	});

	// 	await modalController.onDidDismiss().then((data) => {});
	// }

	async onAvatarUpload(selector: string) {
		const actionSheet = await this.actionSheetController.create({
			// mode: 'ios',
			header: 'Image Source',
			buttons: [
				{
					text: 'Camera',
					icon: 'camera',
					handler: () => {
						this.takePicture(selector);
					},
				},
				{
					text: 'Attachments',
					icon: 'attach-outline',
					handler: () => {
						this.fileInputProfile.nativeElement.click();
					},
				},
			],
		});

		await actionSheet.present().then((data) => {});
		actionSheet.onDidDismiss().then((data) => {});
	}

	async takePicture(selector: string) {
		let tempImage = await this.pictureSketchHelper.takePicture();
		this.saveImage(tempImage, 'user');
	}

	async saveImage(image: string | File, selector: string) {
		this.logger.log('The image info is here', this.userProfileForm.value);

		let imageBase64: string = null;
		if (image instanceof File) {
			if (!(image.type === 'image/jpeg' || image.type === 'image/png')) {
				this.popupHelper.showToast('Invalid file type' + image.type, 'danger');
				return;
			}
			imageBase64 = await this.fileService.blobToBase64(image);
		} else {
			imageBase64 = image;
		}

		// crop image
		let croppedImage = await this.pictureSketchHelper.showCropper(imageBase64, {
			enableAspectRatio: true,
			resizeImageToHeight: 250,
			resizeImageToWidth: 250,
		});

		if (selector === 'user') {
			if (croppedImage) {
				this.profileImage = croppedImage;
				this.imageUpload(this.profileImage, `userAvatar-${this.globalsService.configData.userId}`);
			}
		}
		this.logger.log('clearing the image');
		this.fileInputProfile.nativeElement.value = null;
		this.fileInputProfile.nativeElement.value = null;
	}

	async imageUpload(file: string, name: string, selector: string = 'user') {
		this.logger.log('the image to be uploaded', file, name, selector);
		let postFile = await this.fileService.postFile(file, name, 'user', this.userProfileForm.value.id).subscribe({
			next: (results) => {
				this.logger.log('The results are here', results);
				this.popupHelper.showToast('Image uploaded successfully', 'success');
			},
			error: (error) => {
				this.logger.log('The results are here. got error', error);
				this.popupHelper.showToast('Failed to import image.', 'danger');
			},
		});
		this.logger.log(
			'the file list',
			await this.fileService.getFileList('user', this.globalsService.configData.userId)
		);
	}
}
