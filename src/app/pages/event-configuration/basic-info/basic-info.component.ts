import { QrDownloaderComponent } from './../qr-downloader/qr-downloader.component';
import { PopoverController } from '@ionic/angular';
import { ValidatorsService } from './../../../core/services/validators.service';
import { congressList, contactList, EventService } from '@services/event.service';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';
import { GlobalsService } from '@services/globals.service';
import { NGXLogger } from 'ngx-logger';

interface fileType {
	file?: File;
	name: string;
	uploaded?: boolean;
	uploadProgress: number;
	uploadError?: boolean;
	icon: string;
	disableButton: boolean;
}

export interface basicInfoFormType {
	id: number;
	congressId: number;
	eventName: string;
	eventStartDateTime: string;
	eventEndDateTime: string;
	maxAttendees: number;
	contactId: number;
	contactNumber: string;
	meetingLink: string;
	venueAddress: string;
	RSVPClosingDateTime: string;
	costForMember: number;
	costForNonMember: number;
	costForStudent: number;
	costForWebinar: number;
}

interface basicInfoFormGroup extends FormGroup, basicInfoFormType {
	controls: {
		congressId: AbstractControl;
		eventName: AbstractControl;
		eventStartDateTime: AbstractControl;
		eventEndDateTime: AbstractControl;
		maxAttendees: AbstractControl;
		contactId: AbstractControl;
		contactNumber: AbstractControl;
		meetingLink: AbstractControl;
		venueAddress: AbstractControl;
		RSVPClosingDateTime: AbstractControl;
		costForMember: AbstractControl;
		costForNonMember: AbstractControl;
		costForStudent: AbstractControl;
		costForWebinar: AbstractControl;
	};
}

@Component({
	selector: 'app-basic-info',
	templateUrl: './basic-info.component.html',
	styleUrls: ['./basic-info.component.scss'],
})
export class BasicInfoComponent implements OnInit {

	basicInfoForm: basicInfoFormGroup;

	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;
	@Input() reloadPageData: boolean;

	congressList: congressList[] = [];
	contactList: contactList[] = [];
	fileList: fileType[] = [];
	filesLoaded: boolean = false;

	minDate = new Date().toISOString();
	maxDate = '2200';

	constructor(
		private formBuilder: FormBuilder,
		private eventService: EventService,
		private validatorsService: ValidatorsService,
		private popoverController: PopoverController,
		public _cdr: ChangeDetectorRef,
		private logger: NGXLogger
	) {
		this.basicInfoForm = this.formBuilder.group({
			id: [1, [Validators.maxLength(50)]], //TODO change the event id
			congressId: [null, [Validators.maxLength(50)]],

			eventName: ['', [Validators.required, Validators.maxLength(50)]],

			eventStartDateTime: ['', [Validators.required, Validators.maxLength(50)]],

			eventEndDateTime: ['', [Validators.maxLength(50)]],

			maxAttendees: [
				null,
				[Validators.pattern(validatorsService.REGEX_POSITIVE_INTEGER), Validators.maxLength(50)],
			],
			contactId: [null, [Validators.maxLength(50)]],
			contactNumber: ['', [Validators.maxLength(15)]],
			meetingLink: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(500)]],
			venueAddress: ['', [Validators.required, Validators.maxLength(150)]],
			RSVPClosingDateTime: ['', [Validators.maxLength(50)]],
			costForMember: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(50)]],
			costForNonMember: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(50)]],
			costForStudent: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(50)]],
			costForWebinar: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(50)]],
		}) as basicInfoFormGroup;

		this.basicInfoForm.controls.eventName.valueChanges.subscribe(async (value) => {
			this.eventService.eventName = value;
		});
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
		this.resetVariable();
		this.congressList = await this.eventService.getCongressList();
		this.contactList = await this.eventService.getContactList();

		//populate basic info from API
		this.basicInfoForm.patchValue(this.eventService.eventDetails);
		this.basicInfoForm.controls.eventStartDateTime.setValue(this.eventService.eventDetails.startDate);
		this.basicInfoForm.controls.eventEndDateTime.setValue(this.eventService.eventDetails.endDate);

		this.filesLoaded = true;
		//this.logger.log("testing Max attendees", this.eventService.eventDetails)
	}

	resetVariable() {
		this.fileList = [];
		this.filesLoaded = false;
	}

	contactChange(ev: contactList) {
		this.basicInfoForm.controls.contactId.setValue(ev.id);
		this.basicInfoForm.controls.contactNumber.setValue(ev.number);
	}

	updateAddress(ev) {
		this.basicInfoForm.controls.venueAddress.setValue(ev?.formatted_address);
		this._cdr.detectChanges();
	}

	saveFormData() {}

	async downloadQRCode(eventId: number) {
		const popover = await this.popoverController.create({
			component: QrDownloaderComponent,
			cssClass: 'popover-width-large',
			// event: event,
			backdropDismiss: false,
			translucent: true,
			animated: false,
			componentProps: { basicInfoForm: this.basicInfoForm.value },
		});
		await popover.present();

		await popover.onDidDismiss().then((data) => {});
	}

	// ====================== file functions =========================

	async downloadFile(fileObj: fileType) {
		let tempFile = fileObj.file;
		// let tempFile = await this.fileService.getFile(
		// 	false,
		// 	fileName,
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );

		// this will start a download of the file
		fileDownloader(tempFile, fileObj.name);

		// this opens a new window the point to a local url
		// const url = window.URL.createObjectURL(tempFile);
		// window.open(url);
	}

	// this is used from uploading files selected but the user
	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			// show a temporary file with upload progress
			this.fileList.push({
				file: item,
				icon: '/assets/icons/file.jpeg',
				name: item.name,
				uploaded: true,
				uploadProgress: 0,
				disableButton: false,
			});

			// // this is for the upload progress. it subscribes to a variable in the file service that changes depending on the upload progress
			// let tempSub = this.fileService.uploadProgress.subscribe((value) => {
			// 	this.fileList[this.fileList.length - 1].uploadProgress = value;
			// });
			// // upload image
			// let results: any = await this.fileService.postFile(
			// 	item,
			// 	item.name.substring(0, item.name.lastIndexOf('.')),
			// 	'accidentByMbr',
			// 	this.quoteForm.value.accidentReportId,
			// 	'quote',
			// 	this.variables.accidentCreatorUserId
			// );
			// // unsubscribe from the variable
			// tempSub.unsubscribe();
		}
		// reload file List
		// this.reloadFileList();

		// reset the input value otherwise it won't trigger the function again if the same file is selected
		this.fileInput.nativeElement.value = null;
	}

	async reloadFileList() {
		// // load files list and check for matches
		// this.variables.fileList = await this.fileService.getFileList(
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );
		// // this is use to check for the number could on files named with 'pic-' so the next image upload doesn't overwrite the image
		// let matchedImageNames = this.variables.fileList.filter((item) => item.name.includes('pic-') === true);
		// for (const item of matchedImageNames) {
		// 	let tempIndex = item.name.split('-')[1].split('.')[0];
		// 	if (!isNaN(tempIndex)) {
		// 		tempIndex = Number(tempIndex);
		// 		if (tempIndex > this.variables.largestPictureIndex) this.variables.largestPictureIndex = tempIndex;
		// 	}
		// }
		// this.variables.filesLoaded = true;
	}
	// this will delete a file on the serve and return true if successful
	async deleteFile(fileName: string) {
		let index = this.fileList.findIndex((obj) => obj.name === fileName);
		this.fileList.splice(index, 1);

		// let results = await this.fileService.deleteFile(
		// 	fileName,
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );
		// if (results.message === 'Deleted') {
		// 	// reload file List
		// 	this.reloadFileList();
		// 	return true;
		// } else {
		// 	return false;
		// }
	}
}
