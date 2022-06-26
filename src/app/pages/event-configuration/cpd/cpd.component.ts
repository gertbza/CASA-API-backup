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
import { ProfileService } from '@services/profile.service';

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
		public pictureSketchHelper: PictureSketchHelper,
		public profileService: ProfileService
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

	addQuestion() {
		this.questions.push(
			this.formBuilder.group({
				question: ['', []],

				answer1: ['', []],
				answer2: ['', []],
				answer3: ['', []],
				answer4: ['', []],
				answer5: ['', []],
				correct: [null, []],
			})
		);
	}

	deleteQuestion(index: number) {
		this.questions.removeAt(index);
	}

	ngOnInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.onPageLoad();
		}
	}

	async onPageLoad() {
		this.logger.log('q&a test:', this.CPDform.controls.questions)
		this.CPDform.controls.event_name.setValue(this.eventService.eventDetails.eventName);
		this.CPDform.controls.event_number.setValue(this.eventService.eventDetails.cpdRefNo);
		this.CPDform.controls.cpd_points.setValue(this.eventService.eventDetails.cpdPoints);

		for (const [index, item] of this.eventService.eventDetails.eventQuestions.entries()) {
			// add questions to array
			this.addQuestion();
			this.questions.controls[index].patchValue(item);
		}

		// this is to make sure there are 5 questions in the form
		let noOfQuestion = this.questions.controls.length;
		for (let i = 0; i < 5 - noOfQuestion; i++) {
			// add questions to array
			this.addQuestion();
		}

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
		this.questions.controls[questionIndex].get('correct').setValue(answerIndex + 1);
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

	async downloadPreview() {
		//Download a pdf preview of the info

		//* We use jsPDF; more info can be found here: http://raw.githack.com/MrRio/jsPDF/master/docs/index.html and a live demo here: http://raw.githack.com/MrRio/jsPDF/master/index.html

		let myUser = await this.profileService.getMyProfileInfo().then()
		this.logger.log('my User', myUser)


		let today = new Date().toLocaleString("en-uk", { day: "2-digit",month: "long", year:"numeric" });
		//DOCUMENT STRUCTURE
		const doc = new jsPDF({
			orientation: 'p', //portrait
			unit: 'mm', //units for grid on pdf
			format: 'a4', //measurements/limits for entire grid
			putOnlyUsedFonts: true,
		}); //page is measured in mm: 210*297

		var xOffset = (doc.internal.pageSize.width / 2); 
		doc.setProperties({ title: 'Sample Event' });

		doc.setLineWidth(0.25);
		doc.rect(10, 5, 190, 267);
		//SET LOGO INTO DOCUMENT
		doc.addImage(this.eventLogo, 'PNG', 85, 25, 40, 40, 'center'); //7mm from left, 5mm from top, 40mmX40mm dimensions

		doc.setFontSize(7);
		doc.setFont('Helvetica', 'normal');
		doc.text('This is to certify that', 105,75, { align: 'center' })

		doc.setFontSize(17);
		doc.setFont('Helvetica', 'bold');
		doc.text(`${myUser.title} ${myUser.fname} ${myUser.lname} - ${myUser.councilRegistrationNo}`, 105, 85, { align: 'center' })

		doc.setDrawColor(226, 226, 226);
		doc.line(65, 90, 150, 90);

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('Has participated in the following CPD activity provided by the \n Chiropractic Association of South Africa:', 105, 95, { align: 'center' })


		doc.setFontSize(14);
		doc.setFont('Helvetica', 'bold');
		doc.text(<string>this.CPDform.controls.event_name.value, 105, 115, { align: 'center' });


		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('Held via formally organised special purpose lecture', 105, 135, { align: 'center' })


		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text(`On ${today}`, 105, 145, { align: 'center' })

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text(<string>this.CPDform.controls.event_number.value, 105, 165, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text('CPD Points Awarded', 105, 175, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text(`${this.CPDform.controls.cpd_points.value} Clinical`, 105, 180, { align: 'center' });

		doc.setFontSize(8);
		doc.addImage(this.signature, 'PNG', 95, 185, 50, 30);

		doc.setDrawColor(226, 226, 226);
		doc.line(65, 225, 150, 225);

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text('Dr Bridget Bromfield \n Secretary General - CASA', 105, 235, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('Please Keep this Certificate on Record for Audit Purposes', 105, 245, { align: 'center' });

		//!For deployment/push/development (Downloads the pdf, work for iPhones)
		//doc.save('Quote from Conveyancing Calculator.pdf');

		// //!For local testing only (only display pdf in browser, does not work for iPhones)
		doc.output('dataurlnewwindow');
	}

	async saveInfo() {
		//this.logger.log('cpd component - saveInfo', this.CPDform.value);

		this.logger.log('to post: '+ JSON.stringify(this.CPDform.value))
		this.eventService.postCPD(this.CPDform.value)
		this.logger.log('NO ORDERS YET OF WHAT NEEDS TO BE SAVE');
		// if(this.CPDform){
		// 	this.eventService.postCPD(this.CPDform)
		// 	//this.eventService.postCPDQuestions(this.CPDform.value)
		// 	this.popupHelper.showToast(`Successfully Saved`, 'success');
		// }
		// else{
		// 	this.popupHelper.showToast(`Failed to Save`, 'danger');
		// }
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