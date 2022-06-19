import { EventService } from '@services/event.service';
import { lastValueFrom } from 'rxjs';
import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef } from '@angular/core';
import { NGXLogger } from 'ngx-logger';
import { ActionSheetController } from '@ionic/angular';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { GlobalsService } from '@services/globals.service';
import { jsPDF } from 'jspdf';
import { FormGroup, FormBuilder, Validators, AbstractControl, FormArray } from '@angular/forms';
import { SignaturePad } from 'angular2-signaturepad';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';

type selectorType = 'signature' | 'logo';

@Component({
	selector: 'app-cpd',
	templateUrl: './cpd.component.html',
	styleUrls: ['./cpd.component.scss'],
})
export class CpdComponent implements OnInit {
	@Input() reloadPageData: boolean;

	public eventLogo: string = '';
	public targetImage: any;

	public CPDform: FormGroup;
	public userQuestions: Array<any> = [];

	eventId = 1;
	filetype = 'eventCpd';

	signature: string = '';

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
		public globals: GlobalsService,
		public eventService: EventService,
		public pictureSketchHelper: PictureSketchHelper
	) {
		this.CPDform = this.formBuilder.group({
			event_name: ['', []],
			event_number: ['', []],
			cpd_points: ['', []],
			questions: this.formBuilder.array([]),
		});
	}

	get questions() {
		return this.CPDform.controls.questions as FormArray;
	}
	answers(index) {
		return this.questions.controls[index].get('answers') as FormArray;
	}

	addQuestion() {
		this.questions.push(
			this.formBuilder.group({
				question: ['', []],
				answers: this.formBuilder.array([]),
			})
		);
	}

	addAnswer(index) {
		this.answers(index).push(
			this.formBuilder.group({
				answer: ['', []],
				correctAnswer: [false, []],
			})
		);
	}
	setValue() {
		this.CPDform.setValue({
			event_name:this.eventService.eventDetails.eventName,
			event_number:this.eventService.eventDetails.cpdRefNo,
			cpd_points:this.eventService.eventDetails.cpdPoints,
			questions: this.eventService.eventDetails.eventQuestions.map(question => question.question),
		});
	  }

	deleteQuestion(index: number) {
		this.questions.removeAt(index);
	}
	deleteAnswer(questionIndex: number, answerIndex: number) {
		this.answers(questionIndex).removeAt(answerIndex);
	}

	ngOnInit() {
		// create questions array
		for (let i = 0; i < 5; i++) {
			this.addQuestion();
			for (let j = 0; j < 5; j++) {
				this.addAnswer(i);
			}
		}
	}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.onPageLoad();
		}
	}

	async onPageLoad() {
		
		this.logger.log('cpd test eventQuestions', this.eventService.eventDetails.eventQuestions.map(question => question.question));
		// this.CPDform.controls.event_name.patchValue(this.eventService.eventDetails.eventName);
		// this.CPDform.controls.event_number.patchValue(this.eventService.eventDetails.cpdRefNo);
		// this.CPDform.controls.cpd_points.patchValue(this.eventService.eventDetails.cpdPoints);
		// this.questions.push(this.eventService.eventQuestions);
		// this.CPDform.controls.answers.patchValue(this.eventService.eventAnswers);
		// this.logger.log('cpd test All data', this.eventService.eventDetails);
		this.logger.log('event Questions', this.eventService.eventQuestions);
		// this.logger.log('event Answers 1', this.eventService.eventAnswers);
		this.setValue();
		// get file List
		let fileList = await this.fileService.getFileList(this.filetype, this.eventId);
		// get logo
		let matchedImageNames = fileList.filter((item) => item.includes('logo') === true);
		if (matchedImageNames.length !== 0) {
			this.eventLogo = await this.fileService.getFile(true, matchedImageNames[0], this.filetype, this.eventId);
		}
		// get signature
		matchedImageNames = fileList.filter((item) => item.includes('signature') === true);
		if (matchedImageNames.length !== 0) {
			this.signature = await this.fileService.getFile(true, matchedImageNames[0], this.filetype, this.eventId);
		}
	}

	async getSignature() {
		this.signature = await this.pictureSketchHelper.getSignature();
		this.saveFile(this.signature, 'signature');
	}

	checkboxChange(questionIndex: number, answerIndex: number) {
		for (const [index, item] of this.answers(questionIndex).controls.entries()) {
			if (index !== answerIndex) {
				item.get('correctAnswer').setValue(false);
			}
		}
	}

	async saveFile(image: string | File, selector: selectorType) {
		//false means to show
		// const files: Array<File> = ev.target.files;
		let tempImage: string = '';
		// for (const item of files) {
		if (image instanceof File) {
			if (image.type === 'image/jpeg' || image.type === 'image/png') {
				tempImage = await this.fileService.blobToBase64(image);
			} else {
				this.popupHelper.showToast('Please only upload images in .png, .jpg and .jpeg formats', 'warning');
			}
		} else {
			tempImage = image;
		}

		// selector for variables
		if (selector === 'logo') {
			this.eventLogo = tempImage;
		} else if (selector === 'signature') {
			this.signature = tempImage;
		}

		// upload image
		let results: any = await lastValueFrom(
			this.fileService.postFile(tempImage, selector, this.filetype, this.eventId)
		);

		if (results?.message === 'Success') {
			// selector for variables
			if (selector === 'logo') {
				this.eventLogo = results.fileOrImage;
			} else if (selector === 'signature') {
				this.signature = results.fileOrImage;
			}

			this.popupHelper.showToast(`Successfully imported ${selector}.`, 'success');

			// delete any other files that don't have the name logo
			let deleteFileList = await this.fileService.getFileList(this.filetype, this.eventId);
			const matchedImageNames = deleteFileList.filter((item) => item.includes(selector) === true);
			for (const item of matchedImageNames) {
				if (results.file !== item) {
					this.fileService.deleteFile(item, this.filetype, this.eventId);
				}
			}
		} else {
			// selector for variables
			if (selector === 'logo') {
				this.eventLogo = '';
			} else if (selector === 'signature') {
				this.signature = '';
			}
			this.popupHelper.showToast(`Failed to import ${selector}.`, 'danger');
		}
		// }
	}

	// ============================================PDF Download=====================================================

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

	// ngAfterViewInit() {
	// 	this.signaturePad.set('minWidth', 5);
	// 	this.signaturePad.clear();
	// }
}
