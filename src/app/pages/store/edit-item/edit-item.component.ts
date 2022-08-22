import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActionSheetController, PopoverController } from '@ionic/angular';
import { FileService } from '@services/file.service';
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
	tempImage: string = '';
	otherImages: imageObj[] = [];
	otherImages2: string[] = [];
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
		private globalsService: GlobalsService,
	) {
		this.itemForm = this.formBuilder.group({
			id: [null],
			productCategoryId: [0, [Validators.required]],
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

		//Set the images
		let fileList = await this.fileService.getFileList('product', this.passedProductData.id)
		this.logger.log('is main in list?....',this.mainImage, fileList.includes('main.jpg'))
		if(fileList.includes('main.jpg')){
			this.mainImage = this.passedProductData.itemImageLink;
			this.logger.log('is main in list?....',this.mainImage, fileList.includes('main.jpg'))
		}
		else{
			this.mainImage = 'https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif'
		}
		this.otherImages = this.passedProductData.itemAlternativeImagesObj;
		for(const item of fileList){
			this.logger.log('......', item, item.includes('other'))
			if(item.includes('other')){
				this.logger.log('got existing image', item)
				this.passedProductData.itemAlternativeImagesObj.push(new imageObj(this.globalsService.azureDirectImageURL+`/product/product-${this.passedProductData.id}/${item}`));
				// this.passedProductData.itemAlternativeImages.push(this.globalsService.azureDirectImageURL+`/product/product-${this.passedProductData.id}/other${i}.jpg`);
			}
		}
		if(this.otherImages.length == 0){
			this.passedProductData.itemAlternativeImagesObj.push(new imageObj('https://chiropractic.co.za/wp-content/uploads/2018/11/logo-small-blue.gif'));
		}
		this.logger.info('passed data', this.passedProductData, this.itemForm.value);
		this.dataReady = true;

		this.logger.log('refreshing...', this.passedProductData.description);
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
			}
		});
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

	async showCropper(type: string, image: any) {
		const popover = await this.popoverController.create({
			component: ImageCropperComponent,
			componentProps: {
				name: type,
				cropImageInput: image
			},
			cssClass: 'popover-width-large',
			translucent: true,
		});
		await popover.present();
		await popover.onDidDismiss().then((data) => {
			if(type == 'main'){
				this.assignImage(data.data.result, 'main');
			}
			else{
				//TODO: crop and find new id of the new other image
				this.tempImage = data.data.result
			}
			
		});
	}

	checkImageName(name: string): boolean{
		for(const item of this.otherImages){
			if(item.name == name){
                return false;
            }
		}
		return true;
	}
	async assignImage(image: any, selector: string) {
		this.mainImage = image;
	}

	
	// this function takes the image and then converts it from file to base64. it also uploads the image to the server
	async saveImage(image, selector: string, source: string = 'files') {
		this.logger.log('The image info is here', this.passedProductData?.id);		
		let file = image;

		if (!(file.type === 'image/jpeg' || file.type === 'image/png' || source == 'camera')) {
			this.popupHelper.showToast('Invalid file type' +file.type, 'danger');
			return;
		}

		// let compressedImage = await this.pictureSketchHelper.checkIfImageNeedsCompressFile(file);

		if (selector === 'main') {
			if(source !== 'camera'){
				this.mainImage = await this.fileService.blobToBase64(file);
			}
			await this.showCropper('main', this.mainImage)
			file = this.mainImage;
			this.mainImage = await this.fileService.blobToBase64(this.mainImage);

		} else {
			if (this.newId > -1) {
				this.otherImages = [];
			}
			this.logger.log('cropper.....',this.otherImages);
			let seq: number = 0;
			for(let i:number = 0; i< this.otherImages.length; i++){
				if(this.checkImageName('other' + i)){
					await this.showCropper('other' + i.toString(), await this.fileService.blobToBase64(file))
					this.logger.log('cropper.......the new id of the image is','other' + i.toString() )
					selector = 'other' + i.toString();
					break;
				}
			}
			file = this.tempImage;
			let newAdditionalImages = new imageObj(await this.fileService.blobToBase64(file));
			newAdditionalImages.name = selector;
			newAdditionalImages.id = parseInt(selector.substring(selector.indexOf('other') + 1));
			this.otherImages.push(newAdditionalImages);
		}
		// upload image
		this.logger.log('got here');
		if (this.passedProductData?.id) {
			let results: any = await lastValueFrom(
				this.fileService.postFile(file, selector, 'product', this.passedProductData?.id)
			);
			this.logger.log('got here', results.message);
			// delete previous images
			if (results.message === 'Success') {
				this.popupHelper.showToast(`Successfully uploaded image.`, 'success');
				this.logger.log('image uploaded');
				let deleteFileList = await this.fileService.getFileList('product', this.passedProductData.id);
				const matchedImageNames = deleteFileList.filter((item) => item.includes(selector) === true);
				for (const item of matchedImageNames) {
					if (results.file !== item) {
						this.fileService.deleteFile(item, 'product', this.passedProductData.id);
					}
				}
			} else {
				this.logger.info('error', results.message);
				this.popupHelper.showToast(`Failed to import image`, 'danger');
			}
		} else {
			console.error('Passed Id is null');
		}
		this.logger.log('clearing the image')
		this.fileInputMain.nativeElement.value = null;
		this.fileInputOther.nativeElement.value = null;
	}


	// this is user for uploading pictures take with the camera
	async takePicture(selector: string) {
		let tempImage = new imageObj(await this.pictureSketchHelper.takePicture());
		if (selector === 'main') {
			this.mainImage = tempImage.image;
			this.saveImage(this.mainImage, 'main', 'camera')
		} else {
			this.otherImages.push(tempImage);
			this.saveImage(tempImage, 'other', 'camera')
		}

		// // show a temporary file with upload progress
		// this.variables.fileList.push({
		// 	icon: '/assets/icons/file.jpeg',
		// 	name: 'pic-' + (this.variables.largestPictureIndex + 1),
		// 	uploadProgress: 0,
		// 	disableButton: true,
		// });

		// // this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
		// let tempSub = this.fileService.uploadProgress.subscribe((value) => {
		// 	this.variables.fileList[this.variables.fileList.length - 1].uploadProgress = value;
		// });
		// // upload image
		// let results: any = await this.fileService.postFile(
		// 	tempImage.image,
		// 	'pic-' + (this.variables.largestPictureIndex + 1),
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );
		// // unsubscribe from the variable
		// tempSub.unsubscribe();
		// // reload file List
		// this.reloadFileList();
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
			// if (
			// 	this.variables.imageDriverslicenseFront[index].uploaded === false ||
			// 	(await this.deleteFile(this.variables.imageDriverslicenseFront[index].name))
			// ) {
			this.otherImages.splice(index, 1);
			// }
		}
	}
}
