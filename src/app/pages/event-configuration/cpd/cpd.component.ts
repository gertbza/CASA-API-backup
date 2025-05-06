import { EventService } from '@services/event.service';
import { lastValueFrom, Subscription } from 'rxjs';
import { Component, OnInit, SimpleChanges, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { ActionSheetController } from '@ionic/angular';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { GlobalsService } from '@services/globals.service';
import {
	UntypedFormGroup,
	UntypedFormBuilder,
	Validators,
	FormBuilder,
	FormGroup,
	UntypedFormControl,
	AbstractControl,
	FormControl,
} from '@angular/forms';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { ProfileService } from '@services/profile.service';
import { CertificateService } from '@services/certificate.service';
import { ValidatorsService } from 'app/core/services/validators.service';

type selectorType = 'signature' | 'logo';

@Component({
	selector: 'app-cpd',
	templateUrl: './cpd.component.html',
	styleUrls: ['./cpd.component.scss'],
})
export class CpdComponent implements OnInit {
	@ViewChild('imageInput') imageInput: ElementRef<HTMLInputElement>;

	CPDform: FormGroup;
	CPDQuestionForm: FormGroup[] = [];

	filetype = 'eventCpd';
	// signature: string = '';
	// eventLogo: string = '';

	eventDetailsSub: Subscription;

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
		public validatorsService: ValidatorsService,
		public _cdr: ChangeDetectorRef
	) {
		this.CPDform = this.formBuilder.group({
			id: [null, [Validators.required]],
			// cpdRefNoClinical: ['', [Validators.required, Validators.maxLength(50)]],
			// cpdPointsClinical: [null, [Validators.required, Validators.min(0), Validators.max(4294967295)]],
			cpdRefNoClinical: ['', []],
			cpdPointsClinical: [null, []],
			cpdRefNoEthical: ['', [Validators.required, Validators.maxLength(50)]],
			cpdPointsEthical: [null, [Validators.required, Validators.min(0), Validators.max(4294967295)]],
			minimumScore: [null, [Validators.min(0), Validators.max(5)]],
		});

		this.CPDform.valueChanges.subscribe((value) => {
			this.preferredRequiredCPPPonits();
		});
	}

	ngOnInit() {
		this.resetValues();
		this.eventDetailsSub = this.eventService.eventDetails.subscribe((eventDetails) => {
			if (eventDetails?.id) {
				this.onPageLoad();
			}
		});
	}

	ngOnDestroy() {
		this.eventDetailsSub?.unsubscribe();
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

	resetValues() {
		// reset values
		this.CPDQuestionForm = [];

		// reset images
		this.eventService.signature = '';
		this.eventService.eventLogo = '';
	}

	async onPageLoad() {
		this.resetValues();

		// load values into form
		this.CPDform.patchValue(this.eventService.eventDetails.value);

		// setup questions form
		for (const [index, item] of this.eventService.eventDetails.value.eventQuestions.entries()) {
			// add questions to array
			this.addQuestion();
			this.CPDQuestionForm[index].patchValue(item);
		}

		// get files
		this.getFile();
	}

	async saveInfo() {
		// upload CPDform information
		await this.eventService.postCPD(this.CPDform.value);
		this.popupHelper.showToast('CPD information Successfully Saved ', 'success');
		// refresh info
		this.eventService.eventDetails.next(
			await this.eventService.getEventDetailsEditOnly(this.eventService.eventDetails.value?.id)
		);
	}

	// create new question
	addQuestion() {
		if (this.CPDQuestionForm?.length > 4) {
		} else {
			this.CPDQuestionForm.push(
				this.formBuilder.group({
					id: [null, []],
					question: ['', [Validators.required, Validators.maxLength(1000)]],
					eventId: [this.eventService.eventDetails.value?.id, [Validators.required]],
					answer1: ['', [Validators.maxLength(150)]],
					answer2: ['', [Validators.maxLength(150)]],
					answer3: ['', [Validators.maxLength(150)]],
					answer4: ['', [Validators.maxLength(150)]],
					answer5: ['', [Validators.maxLength(150)]],
					correct: [null, [Validators.required]],
				})
			);
			this.changeMinimumScoreValidation();
		}
	}

	// remove question
	async deleteQuestion(index: number) {
		if (
			await this.popupHelper.showConfirmReturnTrueFalse(
				'Delete question',
				'Would you like to delete this question?',
				'Accept',
				'Decline'
			)
		) {
			if (this.CPDQuestionForm[index].controls.id.value)
				await this.eventService.deleteQuestion(this.CPDQuestionForm[index].controls.id.value);
			this.CPDQuestionForm.splice(index, 1);
			this.changeMinimumScoreValidation();
		}
	}

	changeMinimumScoreValidation() {
		if (this.CPDQuestionForm?.length > 0) {
			this.CPDform.controls.minimumScore.addValidators(Validators.required);
		} else {
			this.CPDform.controls.minimumScore.removeValidators(Validators.required);
		}

		this.CPDform.controls.minimumScore.updateValueAndValidity();
	}

	// save the correct answer
	checkboxChange(ev, questionIndex: number, answerIndex: number) {
		// if checked
		if (ev) {
			this.CPDQuestionForm[questionIndex].controls.correct.setValue(answerIndex + 1);
		}
		// if unchecked
		else {
			this.CPDQuestionForm[questionIndex].controls.correct.setValue(null);
		}
		// mark as dirty
		this.CPDQuestionForm[questionIndex].controls.correct.markAsDirty();
	}

	async onQuestionSubmit(index: number) {
		//  save the question
		let result = await this.eventService.postQuestion(this.CPDQuestionForm[index].value);
		// save id if returned
		if (result?.id) this.CPDQuestionForm[index].controls.id.setValue(result?.id);
		// mark as pristine
		this.CPDQuestionForm[index].markAsPristine();
		// message
		this.popupHelper.showToast('Question save successfully.', 'success');
	}

	preferredRequiredCPPPonits() {
		// Check if all form controls are empty
		if (
			!this.CPDform.value?.cpdRefNoClinical &&
			!this.CPDform.value?.cpdPointsClinical &&
			!this.CPDform.value?.cpdRefNoEthical &&
			!this.CPDform.value?.cpdPointsEthical
		) {
			// Add required validators to all form controls
			this.CPDform.controls.cpdRefNoClinical.addValidators(Validators.required);
			this.CPDform.controls.cpdPointsClinical.addValidators(Validators.required);
			this.CPDform.controls.cpdRefNoEthical.addValidators(Validators.required);
			this.CPDform.controls.cpdPointsEthical.addValidators(Validators.required);
		} else if (this.CPDform.value?.cpdRefNoClinical || this.CPDform.value?.cpdPointsClinical) {
			// Add required validators to clinical form controls and remove from ethical form controls
			this.CPDform.controls.cpdRefNoClinical.addValidators(Validators.required);
			this.CPDform.controls.cpdPointsClinical.addValidators(Validators.required);
			this.CPDform.controls.cpdRefNoEthical.removeValidators(Validators.required);
			this.CPDform.controls.cpdPointsEthical.removeValidators(Validators.required);
		} else {
			// Add required validators to ethical form controls and remove from clinical form controls
			this.CPDform.controls.cpdRefNoClinical.removeValidators(Validators.required);
			this.CPDform.controls.cpdPointsClinical.removeValidators(Validators.required);
			this.CPDform.controls.cpdRefNoEthical.addValidators(Validators.required);
			this.CPDform.controls.cpdPointsEthical.addValidators(Validators.required);
		}

		// Set the touched property of the form control to false to clear validation errors
		this.CPDform.controls.cpdRefNoClinical.markAsUntouched();
		this.CPDform.controls.cpdPointsClinical.markAsUntouched();
		this.CPDform.controls.cpdRefNoEthical.markAsUntouched();
		this.CPDform.controls.cpdPointsEthical.markAsUntouched();

		// Update the value and validation status of all form controls
		this.CPDform.controls.cpdRefNoClinical.updateValueAndValidity({ emitEvent: false });
		this.CPDform.controls.cpdPointsClinical.updateValueAndValidity({ emitEvent: false });
		this.CPDform.controls.cpdRefNoEthical.updateValueAndValidity({ emitEvent: false });
		this.CPDform.controls.cpdPointsEthical.updateValueAndValidity({ emitEvent: false });
	}

	checkIfFieldIsRequired(formControl: FormControl | AbstractControl) {
		return formControl.hasValidator(Validators.required);
	}

	// ================================ file functions====================================

	async getFile() {
		if (this.eventService.eventDetails.value?.id) {
			// this is to stop an error happening if the user leave the page before all the data is loaded and the this.eventService.eventDetails.value?.id get cleared
			let eventId = this.eventService.eventDetails.value?.id;
			// get file List
			let fileList = await this.fileService.getFileList(this.filetype, eventId);
			// get logo
			let matchedImageNames = fileList.filter((item) => item.includes('logo') === true);
			if (matchedImageNames.length !== 0) {
				this.eventService.eventLogo = await this.fileService.getFile(
					true,
					matchedImageNames[0],
					this.filetype,
					eventId
				);
			}
			// get signature
			matchedImageNames = fileList.filter((item) => item.includes('signature') === true);
			if (matchedImageNames.length !== 0) {
				this.eventService.signature = await this.fileService.getFile(
					true,
					matchedImageNames[0],
					this.filetype,
					eventId
				);
			}
		}
	}

	async getSignature() {
		let sketch = await this.pictureSketchHelper.getSignature();
		if (sketch != null) {
			this.eventService.signature = sketch;
			this.saveFile(this.eventService.signature, 'signature');
		}
	}

	async saveFile(image: string | File, selector: selectorType) {
		if (image instanceof File) {
			if (!(image.type === 'image/jpeg' || image.type === 'image/png')) {
				return this.popupHelper.showToast('Invalid file type' + image.type, 'danger');
			}
		}

		let croppedImage = null;
		if (selector === 'logo') {
			// crop image
			croppedImage = await this.pictureSketchHelper.showCropper(image);
		} else {
			croppedImage = image;
		}

		this.imageInput.nativeElement.value = null;

		// selector for variables
		if (selector === 'logo') {
			this.eventService.eventLogo = croppedImage;
		} else if (selector === 'signature') {
			this.eventService.signature = croppedImage;
		}

		// upload image
		let results: any = await lastValueFrom(
			this.fileService.postFile(croppedImage, selector, this.filetype, this.eventService.eventDetails.value.id)
		);

		if (results?.response?.results[0]?.message === 'Success') {
			// selector for variables
			if (selector === 'logo') {
				this.eventService.eventLogo = results.fileOrImage;
			} else if (selector === 'signature') {
				this.eventService.signature = results.fileOrImage;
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
				this.eventService.eventLogo = '';
			} else if (selector === 'signature') {
				this.eventService.signature = '';
			}
			this.popupHelper.showToast(`Failed to import ${selector}.`, 'danger');
		}
		// }
	}

	// ============================================PDF Download=====================================================

	async downloadPreview() {
		//for preview before saving
		await this.certificateService.generateCertificate(this.eventService.eventDetails.value.id, true);
	}
}
