import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActionSheetController } from '@ionic/angular';
import { FileService } from '@services/file.service';
import { categoriesType, shopListType, stockType, StoreService } from '@services/store.service';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { imageObj } from '@components/image-display/image-display.component';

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
	defaultCategory: number = 1;

	passedProductData: stockType = null;
	dataReady: boolean = false;

	categories: categoriesType[] = [];

	constructor(
		private location: Location,
		private pictureSketchHelper: PictureSketchHelper,
		private fileService: FileService,
		private actionSheetController: ActionSheetController,
		private formBuilder: FormBuilder,
		private storeService: StoreService,
		private logger: LoggerService,
		private popupHelper: PopupHelper
	) {
		this.itemForm = this.formBuilder.group({
			id: [null],
			itemCategory: [0, [Validators.required]],
			itemName: ['', [Validators.required]],
			price: ['', [Validators.required]],
			itemDescription: ['', [Validators.required]],
			itemDeliveryOption: ['collect', [Validators.required]],
		});
	}

	ngOnInit() {}

	async ionViewWillEnter() {
		this.passedProductData = <any>this.location.getState();

		// check if there is a passed product data
		// if (this.passedProductData?.itemImageLink) {
		// 	this.mainImage = this.passedProductData.itemImageLink;
		// }
		// if (this.passedProductData?.itemAlternativeImagesObj) {
		// 	this.otherImages = this.passedProductData.itemAlternativeImagesObj;
		// }
		this.itemForm.patchValue(this.passedProductData);
		this.categories = await this.storeService.getCategories();
		if(this.passedProductData?.product_category?.id){
			this.itemForm.controls.itemCategory.setValue(this.passedProductData.product_category.id);
		}
		this.logger.info('passed data', this.passedProductData, this.itemForm.value);
		this.dataReady = true;
	}

	save() {
		let index = this.storeService.shopList.findIndex((obj) => obj.id === this.itemForm.value.id);
		if (index > -1) {
			this.logger.log('The index is.......' + index + this.storeService.shopList[index].name);
			this.logger.log('Item will be edited');
		} else {
			this.logger.log('adding a new item to the list' + index);
			this.storeService.shopList.push({
			...this.itemForm.value,
			itemDescriptionLimitedLength: this.itemForm.value.itemDescription.substring(0, 75) + '...',
			itemImageLink: this.mainImage,
			itemAlternativeImagesObj: this.otherImages,
			});
		}
		this.storeService.postItem(this.itemForm.value);
		this.logger.info('Now we updating the list');
		this.storeService.getStoreListWithSearch(false, '');
		this.location.back();
	}

	isNewItem(){
		let index = this.storeService.shopList.findIndex((obj) => obj.id === this.itemForm.value.id);
		if(index > -1){
			this.logger.log('item is old');
			return index; 
		}
		else{
			this.logger.log('item is new');
			return -1;
		}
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

	// this function takes the image and then converts it from file to base64. it also uploads the image to the server
	async saveImage(ev, selector: string) {
		const file = (ev.target as HTMLInputElement).files[0];

		if (file.type.split('/')[0] !== 'image') {
			this.popupHelper.showToast('Invalid file type', 'danger');
		}

		let compressedImage = await this.pictureSketchHelper.checkIfImageNeedsCompressFile(file);

		if (selector === 'main') {
			this.mainImage = await this.fileService.blobToBase64(compressedImage);
		} else {
			this.otherImages.push(new imageObj(await this.fileService.blobToBase64(compressedImage)));
		}

		// // this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
		// let tempSub = this.fileService.uploadProgress.subscribe((value) => {});
		// // upload image
		// let results: any = await this.fileService.postFile(compressedImage, 'logo', 'mbr');
		// // unsubscribe from the variable
		// tempSub.unsubscribe();

		// // delete previous images
		// if (results.message === 'Success') {
		// 	// convert image to base64
		// 	this.passedProductData.itemImageLink = await this.fileService.blobToBase64(file);
		// 	let fileList = await this.fileService.getFileList('mbr');
		// 	for (const item of fileList) {
		// 		if (results.file !== item.name) {
		// 			this.fileService.deleteFile(item.name, 'mbr');
		// 		}
		// 	}
		// }
	}

	// this is user for uploading pictures take with the camera
	async takePicture(selector: string) {
		let tempImage = new imageObj(await this.pictureSketchHelper.takePicture());
		if (selector === 'main') {
			this.mainImage = tempImage.image;
		} else {
			this.otherImages.push(tempImage);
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
