import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { DecimalPipe, Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActionSheetController } from '@ionic/angular';
import { FileService, uploadEventType } from '@services/file.service';
import { categoriesType, productEventListType, productType, stockType, StoreService } from '@services/store.service';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { imageObj } from '@components/image-display/image-display.component';
import { GlobalsService } from '@services/globals.service';
import { ValidatorsService } from 'app/core/services/validators.service';
import { Router } from '@angular/router';

export interface basicInfoFormType {
	id: number;
	name: string;
	description: string;
	price: number;
}
interface basicInfoFormGroup extends UntypedFormGroup, basicInfoFormType {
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
	itemForm: UntypedFormGroup;

	mainImage: string = '';
	otherImages: imageObj[] = [];
	largestPictureIndex: number = 0;

	defaultCategory: number = 1;
	passedProductData: stockType = null;
	dataReady: boolean = false;
	firstPass: boolean = true;

	deliveryOption: string = '';
	categories: categoriesType[] = [];
	events: productEventListType[] = [];
	selectedEvents: productEventListType[] = [];

	constructor(
		private location: Location,
		private pictureSketchHelper: PictureSketchHelper,
		private fileService: FileService,
		private actionSheetController: ActionSheetController,
		private formBuilder: UntypedFormBuilder,
		private storeService: StoreService,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private globalsService: GlobalsService,
		public validatorsService: ValidatorsService,
		private decimalPipe: DecimalPipe,
		private router: Router
	) {
		this.itemForm = this.formBuilder.group({
			id: [null, [Validators.min(1)]],
			productCategoryId: [0],
			name: ['', [Validators.required, Validators.maxLength(50)]],
			price: ['', [Validators.required, Validators.min(0), this.validatorsService.currencyValidator()]],
			description: ['', [Validators.required, Validators.maxLength(4000)]],
			stockCount: [null, [Validators.required, Validators.min(0), this.validatorsService.integerValidator()]],
			delivery: [false, [Validators.required]],
			collectAtEvent: [false, [Validators.required]],
		}) as basicInfoFormGroup;
		this.itemForm.controls.name.valueChanges.subscribe(async (value) => {
			// this.storeService.name = value;
		});
	}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.dataReady = false;
		this.firstPass = true;
		this.passedProductData = <stockType>this.location.getState();

		this.itemForm.patchValue(this.passedProductData);
		let categoriesFn = async () => {
			this.categories = await this.storeService.getCategories(false);
			if (this.passedProductData?.product_events?.length) {
				this.selectedEvents = this.passedProductData?.product_events?.map((obj) => obj.event);
			}
		};
		let eventsFn = async () => {
			this.events = await this.storeService.getEventsForProduct();
		};

		await Promise.all([eventsFn(), categoriesFn()]);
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
		if (this.itemForm.value.id != null) {
			this.getImages();
		}

		this.dataReady = true;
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
		if (this.firstPass) {
			this.firstPass = false;
		} else {
			this.itemForm.markAsDirty();
		}
	}

	async save() {
		let date: productType = { ...this.itemForm.value, eventId: this.selectedEvents?.map((obj) => obj.id) };

		// send null if the productCategoryId is 0 (None)
		if (date.productCategoryId === 0) {
			date.productCategoryId = null;
		}

		let result = await this.storeService.postItem(date);
		// update id if successful
		if (result?.id) {
			this.itemForm.controls.id.setValue(result.id);
		}
		this.itemForm.markAsPristine();
	}

	// ======================= images  ============================

	async getImages() {
		//Set the images
		let fileList = await this.fileService.getFileList('product', this.itemForm.value.id);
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
						this.globalsService.azureDirectImageURL + `/product/product-${this.itemForm.value.id}/${item}`,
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
		this.logger.log('The image info is here', this.itemForm.value.id);

		if (image instanceof File) {
			if (!(image.type === 'image/jpeg' || image.type === 'image/png')) {
				return this.popupHelper.showToast('Invalid file type' + image.type, 'danger');
			}
		}
		// crop image
		let croppedImage = await this.pictureSketchHelper.showCropper(image);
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

		let postFile = this.fileService.postFile(file, name, 'product', this.itemForm.value.id).subscribe({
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
						if (results?.response?.results[0]?.error) {
							this.popupHelper.showToast(results?.response?.results[0]?.error, 'danger');
						} else {
							this.popupHelper.showToast('Failed to import file.', 'danger');
						}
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
				if (selector === 'other') {
					this.otherImages.pop();
				}
				if (selector === 'main') {
					this.mainImage = null;
				}

				if (
					!(
						error?.toString()?.includes('File is too large') ||
						error?.toString()?.includes('File format not supported')
					)
				) {
					this.popupHelper.showToast('Failed to import file.', 'danger');
				}
			},
		});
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
		let results = await this.fileService.deleteFile(fileName, 'product', this.itemForm.value.id);
		if (results.message === 'Deleted') {
			return true;
		} else {
			return false;
		}
	}
}
