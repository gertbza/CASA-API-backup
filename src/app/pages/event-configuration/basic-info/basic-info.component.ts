import { QrDownloaderComponent } from './../qr-downloader/qr-downloader.component';
import { PopoverController } from '@ionic/angular';
import { ValidatorsService } from './../../../core/services/validators.service';
import { BasicInfoType, congressList, contactList, EventService } from '@services/event.service';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';
import { GlobalsService } from '@services/globals.service';
import { AddBulkMemberComponent } from '@pages/members/add-bulk-member/add-bulk-member.component';
import { NGXLogger } from 'ngx-logger';
import { HttpClient } from '@angular/common/http';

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
		private logger: NGXLogger,
		private httpClient: HttpClient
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
			costForStudents: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(50)]],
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

	saveFormData() {
		this.logger.log('basic info data to post: ',this.basicInfoForm)
		this.eventService.postBasicInfo(this.basicInfoForm.value);
	}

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

	async bulkUpload() {
		const popover = await this.popoverController.create({
			component: AddBulkMemberComponent,
			translucent: true,
			backdropDismiss: false,
			cssClass: 'popover-width-large',
			componentProps: { context: 'invitations' },
		});

		await popover.present();
	}
}
