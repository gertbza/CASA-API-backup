import { QrDownloaderComponent } from './../qr-downloader/qr-downloader.component';
import { IonInput, PopoverController } from '@ionic/angular';
import { ValidatorsService } from './../../../core/services/validators.service';
import { BasicInfoType, congressList, contactList, EventService, eventType } from '@services/event.service';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';
import { GlobalsService } from '@services/globals.service';
import { AddBulkMemberComponent } from '@pages/members/add-bulk-member/add-bulk-member.component';
import { LoggerService } from '@services/logger.service';
import { AuthGuard } from '@guards/auth.guard';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { DecimalPipe } from '@angular/common';

export interface basicInfoFormType {
	id: number;
	parentEventId: number;
	eventStatusId: number;
	eventName: string;
	startDate: string;
	endDate: string;
	maxAttendees: number;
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
		id: AbstractControl;
		parentEventId: AbstractControl;
		eventStatusId: AbstractControl;
		eventName: AbstractControl;
		startDate: AbstractControl;
		endDate: AbstractControl;
		maxAttendees: AbstractControl;
		userId: AbstractControl;
		contactNumber: AbstractControl;
		meetingLink: AbstractControl;
		venueAddress: AbstractControl;
		rsvpDate: AbstractControl;
		costForMember: AbstractControl;
		costForNonMember: AbstractControl;
		costForStudents: AbstractControl;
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

	congressList: eventType[] = [];
	selectedCongress: eventType = null;
	contactList: contactList[] = [];

	filesLoaded: boolean = false;

	contactNumber: string = '';

	minDate = new Date().toISOString();
	maxDate = (new Date().getFullYear() + 10).toString();

	constructor(
		private formBuilder: FormBuilder,
		public eventService: EventService,
		private validatorsService: ValidatorsService,
		private popoverController: PopoverController,
		private logger: LoggerService,
		public _cdr: ChangeDetectorRef,
		public authGuard: AuthGuard,
		public fileService: FileService,
		public popup: PopupHelper,
		private decimalPipe: DecimalPipe
	) {
		this.basicInfoForm = this.formBuilder.group({
			id: [null, [Validators.pattern(validatorsService.REGEX_POSITIVE_INTEGER)]], //TODO change the event id
			parentEventId: [null, [Validators.pattern(validatorsService.REGEX_POSITIVE_INTEGER)]],

			eventStatusId: [null, [Validators.pattern(validatorsService.REGEX_POSITIVE_INTEGER)]],

			eventName: ['', [Validators.required, Validators.maxLength(100)]],

			startDate: ['', [Validators.required, Validators.maxLength(50)]],

			endDate: ['', [Validators.required, Validators.maxLength(50)]],

			maxAttendees: [
				null,
				[
					Validators.required,
					Validators.pattern(validatorsService.REGEX_POSITIVE_INTEGER),
					Validators.maxLength(10),
				],
			],
			userId: [null, [Validators.pattern(validatorsService.REGEX_POSITIVE_INTEGER)]],
			contactNumber: ['', [Validators.maxLength(15)]],
			meetingLink: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(2000)]],
			venueAddress: ['', [Validators.maxLength(250)]],
			rsvpDate: ['', [Validators.required, Validators.maxLength(50)]],
			costForMember: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(10)]],
			costForNonMember: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(10)]],
			costForStudents: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(10)]],
			costForWebinar: [null, [Validators.pattern(validatorsService.REGEX_CURRENCY), Validators.maxLength(10)]],
		}) as basicInfoFormGroup;

		this.basicInfoForm.controls.eventName.valueChanges.subscribe(async (value) => {
			console.log('test point', value);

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
		let getCongressListFN = async () => {
			this.eventService.getCongressList(this.eventService.eventDetails.value?.parentEventId).then((result) => {
				this.congressList = result.filter((obj) => obj.id !== this.eventService.eventDetails?.value?.id);
			});
		};
		this.logger.info('assigning the congress list done');
		let constantListFN = async () => {
			this.contactList = await this.eventService.getContactList();
		};

		// get data from API
		await Promise.all([getCongressListFN(), constantListFN()]);

		//if loading prev event
		if (this.eventService.eventDetails.value?.id) {
			//populate basic info from API
			this.basicInfoForm.patchValue(this.eventService.eventDetails.value);
			//map userId to contacts
			for (const item of this.contactList) {
				if (item.id == this.basicInfoForm.value.userId) {
					this.basicInfoForm.controls.contactNumber.setValue(item?.mobileNo);
				}
			}
		}
		this.filesLoaded = true;
		this.logger.log('basic info form: ', this.basicInfoForm.value);
	}

	resetVariable() {
		this.contactNumber = '';
		this.filesLoaded = false;
	}

	contactChange(ev: any) {
		this.contactNumber = this.contactList.find((a) => ev === a.id)?.mobileNo;
	}

	updateAddress(ev) {
		this.basicInfoForm.controls.venueAddress.setValue(ev?.formatted_address);
		this._cdr.detectChanges();
	}

	async saveFormData() {
		this.logger.log('basic info data to post: ', this.basicInfoForm.value);
		// update the time formats
		let postObj = this.basicInfoForm.value;
		postObj.startDate = this.basicInfoForm.value.startDate ? new Date(this.basicInfoForm.value.startDate) : null;
		postObj.endDate = this.basicInfoForm.value.endDate ? new Date(this.basicInfoForm.value.endDate) : null;

		let results = await this.eventService.postBasicInfo(postObj);
		// if a new event is created then an id will be returned. this can be used to reload the required data
		if (results?.id) {
			this.basicInfoForm.controls.id.setValue(results.id);
			this.eventService.getEventDetails(results.id, true);
		}
	}

	async downloadQRCode(eventId: number) {
		const popover = await this.popoverController.create({
			component: QrDownloaderComponent,
			cssClass: 'popover-width-large',
			// event: event,
			backdropDismiss: false,
			translucent: true,
			animated: false,
			componentProps: { basicInfoForm: this.basicInfoForm.value, eventId: eventId },
		});
		await popover.present();

		await popover.onDidDismiss().then((data) => {});
	}

	numberOnlyValidation(event: any) {
		const pattern = /[0-9.,]/;
		let inputChar = String.fromCharCode(event.charCode);

		if (!pattern.test(inputChar)) {
			// invalid character, prevent input
			event.preventDefault();
		}
	}
	IntegerOnlyValidation($event: any) {
		const pattern = /[0-9]/;
		let inputChar = String.fromCharCode($event.charCode);

		if (!pattern.test(inputChar)) {
			// invalid character, prevent input
			$event.preventDefault();
		}
	}

	async congressChange() {
		this.logger.log('congress change', this.basicInfoForm.value.parentEventId, 'data', this.basicInfoForm.value);
		if (this.basicInfoForm.value.id == null) {
			//the we will update the contacts and all that ish
			// print the congress with parentEventId
			//get parent event object
			this.selectedCongress = this.congressList.find((a) => this.basicInfoForm.value.parentEventId === a.id);
			if (this.selectedCongress) {
				this.logger.log(
					this.congressList,
					'the parent event is this...',
					this.selectedCongress,
					'contact',
					this.contactList
				);
				this.basicInfoForm.controls.userId.setValue(this.selectedCongress?.userId);
				this.contactNumber = this.contactList.find((a) => this.basicInfoForm.value.userId === a.id)?.mobileNo;
				// set dates
				this.basicInfoForm.controls.startDate.setValue(undefined);
				this.basicInfoForm.controls.endDate.setValue(null);
				this.basicInfoForm.controls.rsvpDate.setValue(this.selectedCongress.rsvpDate);
				this.basicInfoForm.controls.venueAddress.setValue(this.selectedCongress.venueAddress);
				this.logger.log('the userId', this.basicInfoForm.value.userId, 'contact', this.contactNumber);

				let tzOffset = new Date().getTimezoneOffset() * 60000; //offset in milliseconds

				this.selectedCongress.startDate = new Date(
					new Date(this.selectedCongress?.startDate).getTime() - tzOffset
				)
					.toISOString()
					.slice(0, -1);
				this.selectedCongress.endDate = new Date(new Date(this.selectedCongress?.endDate).getTime() - tzOffset)
					.toISOString()
					.slice(0, -1);
				this.selectedCongress.rsvpDate = new Date(
					new Date(this.selectedCongress?.rsvpDate).getTime() - tzOffset
				)
					.toISOString()
					.slice(0, -1);
				// this.selectedCongress.startDate = new Date(this.selectedCongress.startDate).toLocaleString();
				this.logger.log('the new date', this.selectedCongress.startDate, tzOffset);
			}
		}
	}
	startDateMax() {
		if (this.selectedCongress?.endDate && this.basicInfoForm.value.endDate) {
			if (new Date(this.selectedCongress?.endDate) < new Date(this.basicInfoForm.value.endDate))
				return this.selectedCongress?.endDate;
			else return this.basicInfoForm.value.endDate;
		} else if (this.selectedCongress?.endDate) return this.selectedCongress?.endDate;
		else if (this.basicInfoForm.value.endDate) return this.basicInfoForm.value.endDate;
		else return this.maxDate;
	}
	endDateMin() {
		if (this.selectedCongress?.startDate && this.basicInfoForm.value.startDate) {
			if (new Date(this.selectedCongress?.startDate) > new Date(this.basicInfoForm.value.startDate))
				return this.selectedCongress?.startDate;
			else return this.basicInfoForm.value.startDate;
		} else if (this.selectedCongress?.startDate) return this.selectedCongress?.startDate;
		else if (this.basicInfoForm.value.startDate) return this.basicInfoForm.value.startDate;
		else return this.minDate;
	}

	RSVPDateMax() {
		if (this.selectedCongress?.startDate && this.basicInfoForm.value.startDate) {
			if (new Date(this.selectedCongress?.startDate) < new Date(this.basicInfoForm.value.startDate))
				return this.selectedCongress?.startDate;
			else return this.basicInfoForm.value.startDate;
		} else if (this.selectedCongress?.startDate) return this.selectedCongress?.startDate;
		else if (this.basicInfoForm.value.startDate) return this.basicInfoForm.value.startDate;
		else return this.minDate;
	}

	async bulkUpload() {
		const popover = await this.popoverController.create({
			component: AddBulkMemberComponent,
			translucent: true,
			backdropDismiss: false,
			cssClass: 'popover-width-large',
			componentProps: {
				context: 'invitations',
				eventInfo: this.basicInfoForm.value,
			},
		});

		await popover.present();
	}

	async downloadRSVPExcel(eventId: number) {
		await this.eventService.getDate();
		this.logger.log(eventId, 'to be downloaded soon');
		await this.eventService.convertRSVPToExcel(eventId);
	}

	async downloadAttendeesExcel(eventId: number) {
		await this.eventService.getDate();
		this.logger.log(eventId, 'to be downloaded soon');
		await this.eventService.convertAttendeesToExcel(eventId);
	}

	async publishEvent(eventId: number) {
		this.logger.log('publishing event', this.basicInfoForm.value);
		if (this.basicInfoForm.valid) {
			await this.eventService.publishEvent(eventId);
		} else {
			this.logger.log('form is invalid');
			this.popup.showToast('Something went wrong. Please fill in all data fields', 'danger');
		}
	}

	roundCurrencyMember() {
		this.basicInfoForm.controls.costForMember.setValue(
			this.decimalPipe.transform(this.basicInfoForm.value.costForMember, '1.2-2')?.replace(/,/g, '')
		);
	}

	roundCurrencyNonMember() {
		this.basicInfoForm.controls.costForNonMember.setValue(
			this.decimalPipe.transform(this.basicInfoForm.value.costForNonMember, '1.2-2')?.replace(/,/g, '')
		);
	}

	roundCurrencyStudent() {
		this.basicInfoForm.controls.costForStudents.setValue(
			this.decimalPipe.transform(this.basicInfoForm.value.costForStudents, '1.2-2')?.replace(/,/g, '')
		);
	}
	roundCurrencyWebinar() {
		this.basicInfoForm.controls.costForWebinar.setValue(
			this.decimalPipe.transform(this.basicInfoForm.value.costForWebinar, '1.2-2')?.replace(/,/g, '')
		);
	}
}
