import { QrDownloaderComponent } from './../qr-downloader/qr-downloader.component';
import { IonInput, PopoverController } from '@ionic/angular';
import { ValidatorsService } from './../../../core/services/validators.service';
import {
	BasicInfoType,
	congressList,
	contactList,
	errorRSVPSignInOUtType,
	eventCongressType,
	EventService,
	eventType,
} from '@services/event.service';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';
import { GlobalsService } from '@services/globals.service';
import { AddBulkMemberComponent } from '@pages/members/add-bulk-member/add-bulk-member.component';
import { LoggerService } from '@services/logger.service';
import { AuthGuard } from '@guards/auth.guard';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { DecimalPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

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
	costForPlusOne: number;
}

interface basicInfoFormGroup extends UntypedFormGroup, basicInfoFormType {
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
		costForPlusOne: AbstractControl;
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

	congressList: eventCongressType[] = [];
	selectedCongress: eventCongressType = null;
	contactList: contactList[] = [];

	filesLoaded: boolean = false;

	contactNumber: string = '';

	minDate = new Date().toISOString();
	maxDate = (new Date().getFullYear() + 10).toString();

	basicInfoFormEventNameSub: Subscription;
	eventDetailsSub: Subscription;

	errorList: errorRSVPSignInOUtType;

	constructor(
		private formBuilder: UntypedFormBuilder,
		public eventService: EventService,
		public validatorsService: ValidatorsService,
		private popoverController: PopoverController,
		private logger: LoggerService,
		public _cdr: ChangeDetectorRef,
		public authGuard: AuthGuard,
		public fileService: FileService,
		public popup: PopupHelper,
		private decimalPipe: DecimalPipe,
		private router: Router,
		private popupHelper: PopupHelper
	) {
		this.basicInfoForm = this.formBuilder.group({
			id: [null, [this.validatorsService.integerValidator()]], //TODO change the event id
			parentEventId: [null, [this.validatorsService.integerValidator()]],

			eventStatusId: [null, [this.validatorsService.integerValidator()]],

			eventName: ['', [Validators.required, Validators.maxLength(100)]],

			startDate: [undefined, [Validators.required, Validators.maxLength(50)]],

			endDate: [undefined, [Validators.required, Validators.maxLength(50)]],

			maxAttendees: [null, [this.validatorsService.integerValidator({ min: 0 }), Validators.maxLength(10)]],
			userId: [null, [Validators.required, Validators.maxLength(50), this.validatorsService.integerValidator()]],
			contactNumber: ['', [Validators.maxLength(15)]],
			meetingLink: ['', [this.validatorsService.urlValidator(), Validators.maxLength(2000)]],
			venueAddress: ['', [Validators.maxLength(250)]],
			rsvpDate: [undefined, [Validators.required, Validators.maxLength(50)]],
			costForMember: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
			costForNonMember: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
			costForStudents: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
			costForWebinar: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
			costForPlusOne: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
		}) as basicInfoFormGroup;

		this.basicInfoFormEventNameSub = this.basicInfoForm.controls.eventName.valueChanges.subscribe(async (value) => {
			this.eventService.eventName = value;
		});
	}

	ngOnInit() {
		this.eventDetailsSub = this.eventService.eventDetails.subscribe((eventDetails) => {
			if (eventDetails !== undefined) {
				// on page load
				this.onPageLoad();
			}
		});
	}

	ngOnDestroy() {
		this.eventDetailsSub?.unsubscribe();
		this.basicInfoFormEventNameSub?.unsubscribe();
	}

	async onPageLoad() {
		this.resetVariable();
		let getCongressListFN = async () => {
			this.eventService.getCongressList(this.eventService.eventDetails.value?.parentEventId).then((result) => {
				// filter this event from the list
				this.congressList = result?.filter((obj) => obj.id !== this.eventService.eventDetails?.value?.id);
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
			this.eventService.eventDetails.next(await this.eventService.getEventDetailsEditOnly(results.id));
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
			componentProps: { eventId: this.basicInfoForm.value.id },
		});
		await popover.present();

		await popover.onDidDismiss().then((data) => {});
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
		// if (this.selectedCongress?.endDate && this.basicInfoForm.value.endDate) {
		// 	if (new Date(this.selectedCongress?.endDate) < new Date(this.basicInfoForm.value.endDate))
		// 		return this.selectedCongress?.startDate;
		// 	else return this.basicInfoForm.value.startDate;
		// } else if (this.selectedCongress?.startDate) return this.selectedCongress?.startDate;
		// else
		if (this.basicInfoForm.value.endDate) return this.basicInfoForm.value.endDate;
		else return this.maxDate;
	}

	correctDateForMinMax(date: string) {
		let tzOffset = new Date().getTimezoneOffset() * 60000; //offset in milliseconds
		return new Date(new Date(date).getTime() - tzOffset).toISOString().slice(0, -1);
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
		await this.eventService.convertRSVPToExcel(eventId);
	}

	async uploadAttendanceExcel(ev: any) {
		const file: File = ev.target.files[0];
		const allowedFileTypes = [
			'.xls',
			'.xlsx',
			'application/vnd.ms-excel',
			'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'.xlsm',
		];
		console.log(file.type);

		if (!allowedFileTypes.includes(file.type)) {
			return this.popupHelper.showToast('Invalid file type: ' + file.type, 'danger');
		}

		await this.eventService.postUpdatedAttendedList(this.basicInfoForm.value.id, file);
	}

	async downloadAttendeesExcel(eventId: number) {
		await this.eventService.convertAttendeesToExcel(eventId);
	}

	async publishEvent(eventId: number) {
		await this.eventService.publishEvent(eventId);
		this.basicInfoForm.disable();
		this.eventService.eventDetails.next(await this.eventService.getEventDetailsEditOnly(eventId));
		this.basicInfoForm.enable();
	}

	async disableEvent(eventId: number) {
		await this.eventService.disableEvent(
			eventId,
			this.eventService.eventDetails.value?.eventStatusId === 3 ? false : true
		);
		this.basicInfoForm.disable();
		this.eventService.eventDetails.next(await this.eventService.getEventDetailsEditOnly(eventId));
		this.basicInfoForm.enable();
	}

	async deleteEvent(eventId: number) {
		if (
			await this.popupHelper.showConfirmReturnTrueFalse(
				'Delete event!',
				'Are you sure you want to delete this event?',
				'Yes',
				'No'
			)
		) {
			await this.eventService.deleteEvent(eventId);
			this.router.navigate(['/app/tabs/events']);
		}
	}
}
