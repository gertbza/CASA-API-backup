import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, Input, SimpleChanges } from '@angular/core';
import { Validations } from '@utils/validations';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';
import { PopupHelper } from '@utils/popup-helper';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActionSheetController } from '@ionic/angular';
import { CustomFileUploads } from '@utils/fileUploads';
import { GlobalsService } from '@services/globals.service';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { CompileShallowModuleMetadata } from '@angular/compiler';
import { Router } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { StorageService } from 'app/core/services/storage.service';

@Component({
	selector: 'app-personal-info',
	templateUrl: './personal-info.component.html',
	styleUrls: ['./personal-info.component.scss'],
})
export class PersonalInfoComponent implements OnInit, AfterViewInit {
	@ViewChild('imageChooser') filePickerRef: ElementRef<HTMLInputElement>;
	@Input() reloadPageData: boolean;

	userProfile = {
		myphoto: '',
	};
	defaultTitle: string;
	validations: Validations = new Validations();
	customFileUploads: CustomFileUploads = new CustomFileUploads();

	public personalInformationForm: FormGroup;
	private chosenPic: any;

	personalInfo: IpersonalInformation = {
		email: null,
		fname: null,
		id: null,
		lname: null,
		profile: {
			fullNames: null,
			id: null,
			idNumber: null,
			incomeTaxNumber: null,
			mobileNumber: null,
			ownEquipment: null,
			ownPpe: null,
			passportNumber: null,
			// profilePhotoId: null,
			resAddr: null,
			saResident: null,
			telNumber: null,
			title: null,
			typDailyRate: null,
			typHourlyRate: null,
			typMonthlyRate: null,
			typWeeklyRate: null,
			workPermit: null,
		},
	};

	sanitizers = {
		name: true,
		surname: true,
		preferredName: true,
		cellNum: true,
		idNum: true,
		incomeTaxNumber: true,
		mobileNumber: true,
		ownEquipment: true,
		ownPpe: true,
		passportNumber: true,
		// profilePhotoId: true,
		resAddr: true,
		saResident: true,
		telNumber: true,
		title: true,
		typDailyRate: true,
		typHourlyRate: true,
		typMonthlyRate: true,
		typWeeklyRate: true,
	};
	showCrop = false;
	cropImageInput: any;
	cropImageOutput: any;

	constructor(
		private storageService: StorageService,
		private globalsService: GlobalsService,
		private actionSheetController: ActionSheetController,
		private popup: PopupHelper,
		private router: Router,
		private formBuilder: FormBuilder,
		private _api: ApiGatewayService,
		private logger: LoggerService
	) {
		this.personalInformationForm = this.formBuilder.group({
			title: ['', Validators.required],
			fullNames: [''],
			surname: ['', Validators.required],
			preferredName: ['', Validators.required],
			mobileNumber: [''],
			idNumber: [''],
			incomeTaxNumber: [''],
			ownEquipment: [''],
			ownPpe: [''],
			passportNumber: [''],
			resAddr: [''],
			saResident: [''],
			telNumber: [''],
			typDailyRate: [''],
			typHourlyRate: [''],
			typMonthlyRate: [''],
			typWeeklyRate: [''],
			workPermit: [''],
		});
		this.userProfile.myphoto = '';
	}

	async getProfile() {
		let res = await this._api.getProfileInfo(null).toPromise();
		this.personalInfo = await res.results;

		await this.storageService.set('userId', this.personalInfo.id);

		this.defaultTitle = this.personalInfo.profile.title;
		this.personalInfo.profile.mobileNumber = this.validations.phoneFormat(this.personalInfo.profile.mobileNumber);
		this.personalInfo.profile.telNumber = this.validations.phoneFormat(this.personalInfo.profile.telNumber);

		await this._api.getProfilePic().subscribe((res) => {
			this.createImageFromBlob(res);
		});
	}

	async ngOnInit() {
		// await this.popup.showLoading('Loading..');
		await this.getProfile();
		// this.popup.dismissLoading();
	}

	ngAfterViewInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
		}
	}

	getAddress(place: object) {
		this.personalInfo.profile.resAddr = place['formatted_address'];
	}

	onValueInParentComponentChanged(place: object) {
		this.personalInfo.profile.resAddr = place['formatted_address'];
	}

	titleChanged(evt) {
		this.personalInfo.profile.title = evt.detail.value;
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

	validateInput(evt) {
		if (this.personalInformationForm.controls.fullNames.value.length < 3) this.sanitizers.name = false;
		else this.sanitizers.name = true;

		if (this.personalInformationForm.controls.surname.value.length < 3) this.sanitizers.surname = false;
		else this.sanitizers.surname = true;

		if (this.personalInformationForm.controls.preferredName.value.length < 3) this.sanitizers.preferredName = false;
		else this.sanitizers.preferredName = true;

		// if (this.personalInformationForm.controls.preferredName.value.length < 3)
		//   this.sanitizers.preferredName = false;
		// else this.sanitizers.preferredName = true;

		if (this.personalInformationForm.controls.telNumber.value.length > 9) {
			if (this.personalInformationForm.controls.telNumber.value.substring(0, 1) == '+') {
				if (this.personalInformationForm.controls.telNumber.value.length < 12) {
					this.sanitizers.telNumber = false;
					return;
				}
			}
			const phoneNumber = parsePhoneNumberFromString('Phone:  ' + this.personalInfo.profile.telNumber, 'ZA');
			if (phoneNumber.isValid()) {
				this.sanitizers.telNumber = true;
				this.personalInfo.profile.telNumber = phoneNumber.formatInternational();
				this.personalInfo.profile.telNumber = this.personalInfo.profile.telNumber.replace(/\s/g, '');
			} else this.sanitizers.telNumber = false;
		} else {
			if (this.personalInformationForm.controls.telNumber.value == '') {
				this.sanitizers.telNumber = true;
				return;
			}
			this.sanitizers.telNumber = false;
		}

		if (this.personalInformationForm.controls.mobileNumber.value.length > 9) {
			if (this.personalInformationForm.controls.mobileNumber.value.substring(0, 1) == '+') {
				if (this.personalInformationForm.controls.mobileNumber.value.length < 12) {
					this.sanitizers.cellNum = false;
					return;
				}
			}
			const phoneNumber = parsePhoneNumberFromString('Phone:  ' + this.personalInfo.profile.mobileNumber, 'ZA');
			if (phoneNumber.isValid()) {
				this.sanitizers.cellNum = true;
				this.personalInfo.profile.mobileNumber = phoneNumber.formatInternational();
				this.personalInfo.profile.mobileNumber = this.personalInfo.profile.mobileNumber.replace(/\s/g, '');
			} else this.sanitizers.cellNum = false;
		} else {
			if (this.personalInformationForm.controls.mobileNumber.value == '') {
				this.sanitizers.cellNum = true;
				return;
			}
			this.sanitizers.cellNum = false;
		}

		if (this.validations.saIdValidation(this.personalInfo.profile.idNumber) === false)
			this.sanitizers.idNum = false;
		else this.sanitizers.idNum = true;
	}

	async saveProfile() {
		// await this.popup.showLoading('Uploading...');
		this.personalInfo.profile.fname = this.personalInfo.fname;
		this.personalInfo.profile.lname = this.personalInfo.lname;
		await this._api.postProfileInfo(this.personalInfo.profile).subscribe(
			(profileRes) => {
				console.log(profileRes);
				this.getProfile();
				this.popup.showAlert('User Profile', 'Profile has been updated successfully');
			},
			(err) => {
				this.popup.showError('Could not update, please try again.');
			}
		);
		// this.popup.dismissLoading();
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
			//   this.popup.showLoading('Uploading...');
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
						this.popup.showAlert('Profile picture', 'Picture has been uploaded successfully');
						// this.popup.dismissLoading();
						this.getProfile();
					} else {
						// this.popup.dismissLoading();
						this.popup.showError('Could not upload files, please try again.');
					}
				})
				.catch((err) => {
					//   this.popup.dismissLoading();
					this.popup.showError('Could not upload files, please try again.');
				});
		}
	}

	viewCV() {
		// this.logger.debug('Personal-info viewCV')
		let request = {
			profileId: this.globalsService.configData.userId,
			referrer: '',
			referrerId: null,
		};
		this.logger.debug('Profile view page ionViewWillLeave', request);
		this.globalsService.profileRequest.next(request);
		this.router.navigateByUrl('app/tabs/profile-view');
	}
}

export interface IpersonalInformation {
	email: string;
	fname: string;
	id: number;
	lname: string;
	profile: {
		fullNames: string;
		id: number;
		fname?: string;
		lname?: string;
		idNumber: string;
		incomeTaxNumber: string;
		mobileNumber: string;
		ownEquipment: boolean;
		ownPpe: boolean;
		passportNumber: string;
		// profilePhotoId: number;
		resAddr: string;
		saResident: boolean;
		telNumber: string;
		title: string;
		typDailyRate: number;
		typHourlyRate: number;
		typMonthlyRate: number;
		typWeeklyRate: number;
		workPermit: string;
	};
}
