import { ProfileService } from '@services/profile.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { UserBio } from '@models/user-bio.model';
import { ActionSheetController } from '@ionic/angular';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { PopupHelper } from '@utils/popup-helper';
import { FileService, uploadEventType } from '@services/file.service';
import { GlobalsService } from '@services/globals.service';

@Component({
	selector: 'app-profile',
	templateUrl: './profile.page.html',
	styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
	@ViewChild('imageChooserProfile') fileInputProfile: ElementRef<HTMLInputElement>;
	user: UserBio = {};
	userProfileForm: UntypedFormGroup;
	profileImage: string;

	constructor(
		public formBuilder: UntypedFormBuilder,
		private logger: LoggerService,
		private validatorsService: ValidatorsService,
		public profileService: ProfileService,
		private actionSheetController: ActionSheetController,
		private popupHelper: PopupHelper,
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
					this.validatorsService.phoneNumberValidator(),
					Validators.maxLength(15),
					Validators.minLength(10),
				],
			],
			councilRegistrationNo: [{ value: '', disabled: true }, [Validators.maxLength(20), Validators.required]],
			email: [{ value: '', disabled: true }, [Validators.maxLength(50), Validators.email, Validators.required]],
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
	}

	async submit() {
		// post the user information to the server
		await this.profileService.postUserDetails(this.userProfileForm.value);
	}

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

		if (image instanceof File) {
			if (!(image.type === 'image/jpeg' || image.type === 'image/png')) {
				return this.popupHelper.showToast('Invalid file type' + image.type, 'danger');
			}
		}

		// crop image
		let croppedImage = await this.pictureSketchHelper.showCropper(image, {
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
	}

	async imageUpload(file: string, name: string, selector: string = 'user') {
		let postFile = await this.fileService.postFile(file, name, 'user', this.userProfileForm.value.id).subscribe({
			next: (results) => {
				this.logger.log('The results are here', results);
				if (results.type === uploadEventType.fileUploadComplete) {
					if (results?.response?.results[0]?.message === 'Success') {
						this.popupHelper.showToast('Image uploaded successfully', 'success');
					} else {
						if (results?.response?.results[0]?.error) {
							this.popupHelper.showToast(results?.response?.results[0]?.error, 'danger');
						} else {
							this.popupHelper.showToast('Failed to import file.', 'danger');
						}
					}
				}
			},
			error: (error) => {
				this.popupHelper.showToast('Failed to import image.', 'danger');

				if (
					!(
						error?.toString()?.includes('File is too large') ||
						error?.toString()?.includes('File format not supported')
					)
				) {
					this.logger.log('The results are here. got error', error);
				}
			},
		});
		this.logger.log(
			'the file list',
			await this.fileService.getFileList('user', this.globalsService.configData.userId)
		);
	}
}
