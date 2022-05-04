import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { NGXLogger } from 'ngx-logger';
import { BasicInfoComponent } from '@pages/event-configuration/basic-info/basic-info.component';
import { ActionSheetController } from '@ionic/angular';
import { imageObj } from '@components/image-display/image-display.component';
import * as uuid from 'uuid';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { GlobalsService } from '@services/globals.service';
import { jsPDF } from 'jspdf';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { SignaturePad } from 'angular2-signaturepad';

@Component({
	selector: 'app-cpd',
	templateUrl: './cpd.component.html',
	styleUrls: ['./cpd.component.scss'],
})
export class CpdComponent implements OnInit {
	@Input() reloadPageData: boolean;
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;

	public basicInfo: BasicInfoComponent;
	public eventLogo: any = 'assets/icons/icon-192x192.png';
	public targetImage: any;

	public largestPictureIndex: number = 0;
	public picImages: Array<imageObj> = [];
	imageChangedEvent: any = '';

	public CPDform: FormGroup;
	public userQuestions: Array<any> = [];

	signaturePadOptions: Object = {
		minWidth: 5,
		canvasWidth: 500,
		canvasHeight: 300,
	};
	@ViewChild(SignaturePad) signaturePad: SignaturePad;

	constructor(
		private logger: NGXLogger,
		public actionSheetController: ActionSheetController,
		private popupHelper: PopupHelper,
		private fileService: FileService,
		private formBuilder: FormBuilder,
		public globals: GlobalsService
	) {
		this.CPDform = this.formBuilder.group({
			event_name: ['',[]],
			event_number: ['',[]],
			cpd_points: ['',[]],
			question1: ['',[]],
			answer1: ['',[]],
			question2: ['',[]],
			answer2: ['',[]],
			question3: ['',[]],
			answer3: ['',[]],
			question4: ['',[]],
			answer4: ['',[]],
			question5: ['',[]],
			answer5: ['',[]],
		}); 
	}

	ngOnInit() {
		this.CPDform.valueChanges.subscribe((res) => {
			console.log(res);
		});
		this.userQuestions.push(
			{
				questionID: 'Question ',
				questionValue: ' ',
				questionAnswers: [
					{
						answerID: 2,
						answerValue: '',
					},
					{
						answerID: 2,
						answerValue: '',
					},
					{
						answerID: 3,
						answerValue: '',
					},
					{
						answerID: 4,
						answerValue: '',
					},
					{
						answerID: 5,
						answerValue: '',
					},
				],
			},
			{
				questionID: 'Question ',
				questionValue: ' ',
				questionAnswers: [
					{
						answerID: 2,
						answerValue: '',
					},
					{
						answerID: 2,
						answerValue: '',
					},
					{
						answerID: 3,
						answerValue: '',
					},
					{
						answerID: 4,
						answerValue: '',
					},
					{
						answerID: 5,
						answerValue: '',
					},
				],
			},
			{
				questionID: 'Question ',
				questionValue: ' ',
				questionAnswers: [
					{
						answerID: 2,
						answerValue: '',
					},
					{
						answerID: 2,
						answerValue: '',
					},
					{
						answerID: 3,
						answerValue: '',
					},
					{
						answerID: 4,
						answerValue: '',
					},
					{
						answerID: 5,
						answerValue: '',
					},
				],
			}
		);
	}

	ionViewWillEnter() {
		this.logger.log('MARK TESt', this.basicInfo.basicInfoForm.value);
	}

	async uploadLogo() {
		// this.targetImage = targetImage;
		const actionSheet = await this.actionSheetController.create({
			// mode: 'ios',
			header: 'Image Source',
			buttons: [
				{
					text: 'Attachments',
					icon: 'attach-outline',
					handler: () => {
						this.fileInput.nativeElement.click();
					},
				},
			],
		});
		await actionSheet.present();
	}

	async saveFile(ev) {
		//false means to show
		this.imageChangedEvent = ev;
		const files: Array<File> = ev.target.files;
		this.logger.log(files);
		for (const item of files) {
			if (item.type === 'image/jpeg' || item.type === 'image/png') {
				let imageObject = new imageObj(await this.fileService.blobToBase64(item));

				this.picImages.push(imageObject);

				if (
					!(await this.imageUpload(
						this.picImages[this.picImages.length - 1],
						uuid.v4() + '_' + 'pic-' + (this.largestPictureIndex + 1),
						false
					))
				) {
					this.popupHelper.showToast('Successfully imported Logo. Click save below to SAVE.', 'success');
				}
			} else {
				this.popupHelper.showToast('Please only upload images in .png, .jpg and .jpeg formats', 'warning');
			}
		}
	}

	async imageUpload(object, fileNameNoExtension: string, targetImage, uplaodOrShow: boolean = false) {
		// this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
		// let tempSub = this.fileService.uploadProgress.subscribe((value) => {
		// 	object.uploadProgress = value;
		// });
		this.eventLogo = object.image;

		// this.logger.log('Mark 06',
		// 	object.image,
		// 	fileNameNoExtension,
		// 	this.filetype,
		// 	'',
		// 	this.passedBlogId,
		// 	object
		// );

		// if(uplaodOrShow) {
		// 	var results: any = await this.fileService.postFile(
		// 		object.image,
		// 		fileNameNoExtension,
		// 		this.filetype,
		// 		'',
		// 		this.passedBlogId,
		// 		object
		// 	);
		// }

		// add to the index on each upload
		// this.largestPictureIndex += 1;

		// unsubscribe from the variable
		// tempSub.unsubscribe();
		return false;

		// if (results.message === 'Success') {
		// 	object.name = results.file;
		// 	object.uploaded = true;
		// 	return true;
		// } else {
		// 	object.uploaded = false;
		// 	object.uploadError = true;
		// 	return false;
		// }
	}

	downloadPreview() {
		//Download a pdf preview of the info

		//* We use jsPDF; more info can be found here: http://raw.githack.com/MrRio/jsPDF/master/docs/index.html and a live demo here: http://raw.githack.com/MrRio/jsPDF/master/index.html

		//DOCUMENT STRUCTURE
		const doc = new jsPDF({
			orientation: 'p', //portrait
			unit: 'mm', //units for grid on pdf
			format: 'a4', //measurements/limits for entire grid
			putOnlyUsedFonts: true,
		}); //page is measured in mm: 210*297

		doc.setProperties({ title: 'Sample Event' });

		//SET LOGO INTO DOCUMENT
		doc.addImage(this.eventLogo, 'PNG', 7, 5, 40, 40); //7mm from left, 5mm from top, 40mmX40mm dimensions

		doc.setFontSize(20);

		doc.text(<string>this.CPDform.controls.event_name.value, 120, 15, { align: 'center' });

		doc.setFontSize(16);

		doc.text(<string>this.CPDform.controls.event_number.value, 10, 50);

		//!For deployment/push/development (Downloads the pdf, work for iPhones)
		// doc.save('Quote from Conveyancing Calculator.pdf');

		// //!For local testing only (only display pdf in browser, does not work for iPhones)
		doc.output('dataurlnewwindow');
	}

	saveInfo() {
		this.logger.log('NO ORDERS YET OF WHAT NEEDS TO BE SAVE');
		//!Take note that info entered in is not emitted to basicInfo Form; maybe form should be created in event-configuration.ts and be sent as input data as well as retrieved as output
	}

	drawComplete() {
		//image URL to be send down to API
		console.log(this.signaturePad.toDataURL());
	}
	drawStart() {}

	ngAfterViewInit() {
		this.signaturePad.set('minWidth', 5);
		this.signaturePad.clear();
	}
}
