import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActionSheetController, PopoverController } from '@ionic/angular';
import { FileService, uploadEventType } from '@services/file.service';
import { categoriesType, shopListType, stockType, StoreService } from '@services/store.service';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { imageObj } from '@components/image-display/image-display.component';
import { from, lastValueFrom } from 'rxjs';
import { ImageCropperComponent } from '@components/image-cropper/image-cropper.component';
import { GlobalsService } from '@services/globals.service';

export interface basicInfoFormType {
	id: number;
	name: string;
	description: string;
	price: number;
}
interface basicInfoFormGroup extends FormGroup, basicInfoFormType {
	controls: {
		id: AbstractControl;
		name: AbstractControl;
		price: AbstractControl;
		description: AbstractControl;
	};
}
@Component({
	selector: 'app-edit-item',
	templateUrl: './edit-item.component.html',
	styleUrls: ['./edit-item.component.scss'],
})
export class EditItemComponent implements OnInit {
	@ViewChild('imageChooserMain') fileInputMain: ElementRef<HTMLInputElement>;
	@ViewChild('imageChooserOther') fileInputOther: ElementRef<HTMLInputElement>;
	itemForm: FormGroup;

	mainImage: string = '';
	otherImages: imageObj[] = [];
	largestPictureIndex: number = 0;

	defaultCategory: number = 1;
	newEvent: boolean = false;
	passedProductData: stockType = null;
	dataReady: boolean = false;

	deliveryOption: string = '';
	newId: number = -1;
	categories: categoriesType[] = [];

	constructor(
		private location: Location,
		private pictureSketchHelper: PictureSketchHelper,
		private fileService: FileService,
		private actionSheetController: ActionSheetController,
		private formBuilder: FormBuilder,
		private storeService: StoreService,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private popoverController: PopoverController,
		private globalsService: GlobalsService
	) {
		this.itemForm = this.formBuilder.group({
			id: [null],
			productCategoryId: [0, [Validators.required, Validators.min(1)]],
			name: ['', [Validators.required]],
			price: ['', [Validators.required]],
			description: ['', [Validators.required]],
			delivery: [false, [Validators.required]],
			collectAtEvent: [false, [Validators.required]],
			// itemDeliveryOption: ['collect', [Validators.required]],
		}) as basicInfoFormGroup;
		this.itemForm.controls.name.valueChanges.subscribe(async (value) => {
			this.storeService.name = value;
		});
	}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.passedProductData = <any>this.location.getState();
		this.logger.log('the id is..', this.passedProductData.id);
		this.newEvent = this.passedProductData.id == null;
		this.itemForm.patchValue(this.passedProductData);
		this.categories = await this.storeService.getCategories();
		if (this.passedProductData?.product_category?.id) {
			this.itemForm.controls.productCategoryId.setValue(this.passedProductData.product_category.id);
		}
		// update the delivery option
		if (this.itemForm.value.delivery) {
			this.deliveryOption = 'delivery';
		} else if (this.itemForm.value.collectAtEvent) {
			this.deliveryOption = 'collect';
		} else {
			this.deliveryOption = 'na';
		}

		// get images
		if (!this.newEvent) {
			this.getImages();
		}

		this.logger.info('passed data', this.passedProductData, this.itemForm.value);
		this.dataReady = true;

		this.logger.log('refreshing...', this.passedProductData.description);
	}

	async getImages() {
		//Set the images
		let fileList = await this.fileService.getFileList('product', this.passedProductData.id);
		this.logger.log('is main in list?....', this.mainImage, fileList.includes('main.jpeg'));
		if (fileList.includes('main.jpeg')) {
			this.mainImage = this.passedProductData.itemImageLink;
			this.logger.log('is main in list?....', this.mainImage, fileList.includes('main.jpeg'));
		}

		for (const item of fileList) {
			this.logger.log('......', item, item.includes('other'));
			if (item.includes('other')) {
				this.logger.log('got existing image', item);
				this.otherImages.push(
					new imageObj(
						this.globalsService.azureDirectImageURL +
							`/product/product-${this.passedProductData.id}/${item}`,
						item,
						true
					)
				);
			}

			// get highest index
			let tempName = item.split('-');
			let tempIndex = Number(tempName[tempName.length - 1].split('.')[0]);
			if (!isNaN(tempIndex)) {
				tempIndex = Number(tempIndex);
				if (tempIndex > this.largestPictureIndex) this.largestPictureIndex = tempIndex;
			}
		}
	}

	updateDeliveryOptions(ev: { detail: { value: any } }) {
		if (ev.detail.value === 'delivery') {
			this.itemForm.controls.delivery.setValue(true);
			this.itemForm.controls.collectAtEvent.setValue(false);
		} else if (ev.detail.value === 'collect') {
			this.itemForm.controls.delivery.setValue(false);
			this.itemForm.controls.collectAtEvent.setValue(true);
		} else {
			this.itemForm.controls.delivery.setValue(false);
			this.itemForm.controls.collectAtEvent.setValue(false);
		}
	}

	async save() {
		this.logger.log(this.itemForm.value);
		await this.storeService.postItem(this.itemForm.value).then((result) => {
			if (result != false) {
				this.passedProductData.id = result.id;
				this.newId = result.id;
				this.itemForm.controls.id.setValue(result.id);
			}
		});
	}
	getCategoriesWithOutAll() {
		return this.categories.filter((item) => item.id != 0);
	}
	// ======================= images  ============================

	// this is to offer the user if they want to take a picture or select files
	async fileOrImageSelector(selector: string) {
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
						if (selector === 'main') {
							this.fileInputMain.nativeElement.click();
						} else {
							this.fileInputOther.nativeElement.click();
						}
					},
				},
			],
		});

		await actionSheet.present().then((data) => {});
		actionSheet.onDidDismiss().then((data) => {});
	}

	checkImageName(name: string): boolean {
		for (const item of this.otherImages) {
			if (item.name == name) {
				return false;
			}
		}
		return true;
	}

	// this function takes the image and then converts it from file to base64. it also uploads the image to the server
	async saveImage(image: string | File, selector: string) {
		this.logger.log('The image info is here', this.passedProductData?.id);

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
		let croppedImage = await this.pictureSketchHelper.showCropper(imageBase64);
		if (selector === 'main') {
			if (croppedImage) {
				this.mainImage = croppedImage;
				this.imageUpload(this.mainImage, 'main');
			}
		} else {
			if (croppedImage) {
				let imageObject = new imageObj(croppedImage);
				this.otherImages.push(imageObject);
				this.imageUpload(croppedImage, 'other-' + (this.largestPictureIndex + 1), 'other');
			}
		}
		this.logger.log('clearing the image');
		this.fileInputMain.nativeElement.value = null;
		this.fileInputOther.nativeElement.value = null;
	}

	// pass the image object to the function but make sure it is by reference and not copying the object otherwise it won't work
	async imageUpload(file: string, name: string, selector: string = 'main') {
		// upload image
		// let results: any = await lastValueFrom(
		this.logger.log('the image to be uploaded', file, name, selector);
		let postFile = this.fileService.postFile(file, name, 'product', this.passedProductData?.id).subscribe({
			next: (results) => {
				if (results.type === uploadEventType.fileUploadProgress) {
					if (selector === 'other') {
						this.otherImages[this.otherImages.length - 1].uploadProgress = results.progress;
					}
				} else if (results.type === uploadEventType.fileUploadComplete) {
					if (results?.response?.results[0]?.message === 'Success') {
						if (selector === 'other') {
							this.otherImages[this.otherImages.length - 1].name = results?.response?.results[0]?.file;
							this.otherImages[this.otherImages.length - 1].uploaded = true;
						}
					} else {
						this.popupHelper.showToast('Failed to import image.', 'danger');
						if (selector === 'other') {
							this.otherImages.pop();
						}
						if (selector === 'main') {
							this.mainImage = null;
						}
					}

					if (selector === 'other') {
						// add to the index on each upload
						this.largestPictureIndex += 1;
					}
					// unsubscribe from the post file
					postFile.unsubscribe();
				}
			},
			error: (error) => {
				this.popupHelper.showToast('Failed to import image.', 'danger');
				if (selector === 'other') {
					this.otherImages.pop();
				}
				if (selector === 'main') {
					this.mainImage = null;
				}
			},
		});
		// );
	}

	// this is user for uploading pictures take with the camera
	async takePicture(selector: string) {
		let tempImage = await this.pictureSketchHelper.takePicture();
		if (selector === 'main') {
			this.saveImage(tempImage, 'main');
		} else {
			this.saveImage(tempImage, 'other');
		}
	}
	// used to remove images
	async deleteImage(index: number) {
		if (
			await this.popupHelper.showConfirmReturnTrueFalse(
				'Delete Image',
				'Would you like to delete this image',
				'Accept',
				'Decline'
			)
		) {
			if (this.otherImages[index].uploaded === false || (await this.deleteFile(this.otherImages[index].name))) {
				this.otherImages.splice(index, 1);
				this.popupHelper.showToast('File deleted', 'success');
			}
		}
	}

	// this will delete a file on the serve and return true if successful
	async deleteFile(fileName: string) {
		let results = await this.fileService.deleteFile(fileName, 'product', this.passedProductData?.id);
		if (results.message === 'Deleted') {
			return true;
		} else {
			return false;
		}
	}

	numberOnlyValidation(event: any) {
		const pattern = /[0-9.,]/;
		let inputChar = String.fromCharCode(event.charCode);

		if (!pattern.test(inputChar)) {
			// invalid character, prevent input
			event.preventDefault();
		}
	}
}
