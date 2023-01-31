import { Location } from '@angular/common';
import { eventQuestions, EventService } from '@services/event.service';
import { lastValueFrom } from 'rxjs';
import { Component, OnInit, Input, SimpleChanges, ViewChild } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { ActionSheetController } from '@ionic/angular';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { GlobalsService } from '@services/globals.service';
import { FormGroup, FormBuilder, FormArray, Validators } from '@angular/forms';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { ProfileService } from '@services/profile.service';
import { CertificateService } from '@services/certificate.service';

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

	// eventId = 1;
	filetype = 'eventCpd';

	signature: string = '';

	constructor(
		private logger: LoggerService,
		public actionSheetController: ActionSheetController,
		private popupHelper: PopupHelper,
		private fileService: FileService,
		private formBuilder: FormBuilder,
		public globals: GlobalsService,
		public eventService: EventService,
		public pictureSketchHelper: PictureSketchHelper,
		public profileService: ProfileService,
		public certificateService: CertificateService,
		private location: Location
	) {
		this.CPDform = this.formBuilder.group({
			event_name: ['', []],
			event_number: ['', [Validators.required, Validators.maxLength(50)]],
			cpd_points: ['', [Validators.required, Validators.min(1)]],
			questions: this.formBuilder.array([]),
		});
	}

	get questions() {
		return this.CPDform.controls.questions as FormArray;
	}

	addQuestion() {
		if (this.questions.length > 4) {
			this.logger.log('question blocked');
		} else {
			this.logger.log('question added');
			this.questions.push(
				this.formBuilder.group({
					id: [null, []],
					question: ['', [Validators.required, Validators.maxLength(1000)]],

					answer1: ['', [Validators.maxLength(150)]],
					answer2: ['', [Validators.maxLength(150)]],
					answer3: ['', [Validators.maxLength(150)]],
					answer4: ['', [Validators.maxLength(150)]],
					answer5: ['', [Validators.maxLength(150)]],
					correct: [null, [Validators.required]],
				})
			);
		}
	}

	deleteQuestion(index: number) {
		this.questions.removeAt(index);
	}

	ngOnInit() {
		this.eventService.eventDetails.subscribe((eventDetails) => {
			if (eventDetails?.id && this.location.path().includes('event-configuration')) {
				this.onPageLoad();
			}
		});
	}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			if (this.eventService.eventDetails.value?.id) {
				this.onPageLoad();
			}
		}
	}

	async onPageLoad() {
		// removes added questions on load from previous page load
		while (this.CPDform.value.questions.length !== 0) {
			this.deleteQuestion(0);
		}

		this.logger.log('q&a test:', this.CPDform.controls.questions);
		this.CPDform.controls.event_name.setValue(this.eventService.eventDetails.value.eventName);
		this.CPDform.controls.event_number.setValue(this.eventService.eventDetails.value.cpdRefNo);
		this.CPDform.controls.cpd_points.setValue(this.eventService.eventDetails.value.cpdPoints);

		for (const [index, item] of this.eventService.eventDetails.value.eventQuestions.entries()) {
			// add questions to array
			this.addQuestion();
			this.questions.controls[index].patchValue(item);
		}

		// this is to make sure there are 5 questions in the form
		// let noOfQuestion = this.questions.controls.length;
		// for (let i = 0; i < 5 - noOfQuestion; i++) {
		// 	// add questions to array
		// 	this.addQuestion();
		// }

		// get file List
		let fileList = await this.fileService.getFileList(this.filetype, this.eventService.eventDetails.value.id);
		// get logo
		let matchedImageNames = fileList.filter((item) => item.includes('logo') === true);
		if (matchedImageNames.length !== 0) {
			this.eventLogo = await this.fileService.getFile(
				true,
				matchedImageNames[0],
				this.filetype,
				this.eventService.eventDetails.value.id
			);
		}
		// get signature
		matchedImageNames = fileList.filter((item) => item.includes('signature') === true);
		if (matchedImageNames.length !== 0) {
			this.signature = await this.fileService.getFile(
				true,
				matchedImageNames[0],
				this.filetype,
				this.eventService.eventDetails.value.id
			);
		}
	}

	async getSignature() {
		let sketch = await this.pictureSketchHelper.getSignature();
		if (sketch != null) {
			this.signature = sketch;
			this.saveFile(this.signature, 'signature');
		}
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

		//if selection of image was cancelled
		if (tempImage == null) {
			return false;
		}

		// selector for variables
		if (selector === 'logo') {
			this.eventLogo = tempImage;
		} else if (selector === 'signature') {
			this.logger.log('We still arrived here', tempImage);
			this.signature = tempImage;
		}

		// upload image
		let results: any = await lastValueFrom(
			this.fileService.postFile(tempImage, selector, this.filetype, this.eventService.eventDetails.value.id)
		);

		if (results?.response?.results[0]?.message === 'Success') {
			// selector for variables
			if (selector === 'logo') {
				this.eventLogo = results.fileOrImage;
			} else if (selector === 'signature') {
				this.signature = results.fileOrImage;
			}

			this.popupHelper.showToast(`Successfully imported ${selector}.`, 'success');

			// delete any other files that don't have the name logo
			let deleteFileList = await this.fileService.getFileList(
				this.filetype,
				this.eventService.eventDetails.value.id
			);
			const matchedImageNames = deleteFileList.filter((item) => item.includes(selector) === true);
			for (const item of matchedImageNames) {
				if (results?.response?.results[0]?.file !== item) {
					this.fileService.deleteFile(item, this.filetype, this.eventService.eventDetails.value.id);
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
		//for preview before saving
		this.eventService.eventDetails.value.cpdPoints = this.CPDform.value.cpd_points;
		this.eventService.eventDetails.value.cpdRefNo = this.CPDform.value.event_number;
		this.logger.log('preview clicked', this.eventService.eventDetails.value);
		await this.certificateService.generateCertificate(this.eventService.eventDetails.value.id);
	}

	async saveInfo() {
		let postArray = [];

		// upload CPDform information
		postArray.push(this.eventService.postCPD(this.CPDform.value));

		// upload all the questions
		for (const [index, question] of this.CPDform.value.questions.entries()) {
			let eventQuestions: eventQuestions = question;
			eventQuestions.eventId = this.eventService.eventDetails.value.id;
			postArray.push(
				this.eventService.postQuestion(eventQuestions).then((result) => {
					// this is to update the question id so it doesn't create a new question every time
					if (result?.id) {
						this.questions.controls[index].get('id').setValue(result.id);
					}
					return result;
				})
			);
		}

		// send all functions at the same time
		let results = await Promise.all(postArray);

		for (const result of results) {
			if (!result?.id && result[0] !== 1) {
				this.popupHelper.showToast('Failed to save CPD information', 'danger');
				return;
			}
		}
		this.popupHelper.showToast('Information Successfully Saved ', 'success');
	}

	IntegerOnlyValidation($event: any) {
		const pattern = /[0-9]/;
		let inputChar = String.fromCharCode($event.charCode);

		if (!pattern.test(inputChar)) {
			// invalid character, prevent input
			$event.preventDefault();
		}
	}
}
