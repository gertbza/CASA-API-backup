import { QrDownloaderComponent } from './../qr-downloader/qr-downloader.component';
import { PopoverController } from '@ionic/angular';
import { ValidatorsService } from './../../../core/services/validators.service';
import { contactList, errorRSVPSignInOUtType, eventCongressType, EventService } from '@services/event.service';
import {
	UntypedFormGroup,
	UntypedFormBuilder,
	Validators,
	AbstractControl,
	ValidatorFn,
	ValidationErrors,
} from '@angular/forms';
import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { AddBulkMemberComponent } from '@pages/members/add-bulk-member/add-bulk-member.component';
import { LoggerService } from '@services/logger.service';
import { AuthGuard } from '@guards/auth.guard';
import { FileService } from '@services/file.service';
import { PopupHelper } from '@utils/popup-helper';
import { DecimalPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import validator from 'validator';
import { formatISO } from 'date-fns';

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
	exclusiveEvent: boolean;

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
		exclusiveEvent: AbstractControl;
	};
}

type dateValidatorType = 'congressStartDate' | 'congressEndDate' | 'congressRSVPDate';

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

	// contactNumber: string = '';

	minDate = new Date().toISOString().split('T')[0];
	maxDate = (new Date().getFullYear() + 10).toString().split('T')[0];

	basicInfoFormEventNameSub: Subscription;
	basicInfoFormDateSub: Subscription;

	eventDetailsSub: Subscription;

	errorList: errorRSVPSignInOUtType['result'];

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
	id: [null, [this.validatorsService.integerValidator()]],
	parentEventId: [null, [this.validatorsService.integerValidator()]],
	eventStatusId: [null, [this.validatorsService.integerValidator()]],
	eventName: ['', [Validators.required, Validators.maxLength(100)]],
	startDate: [formatISO(new Date()), [Validators.required, Validators.maxLength(50), this.dateValidator()]],
	endDate: [formatISO(new Date()), [Validators.required, Validators.maxLength(50), this.dateValidator('congressEndDate')]],
	maxAttendees: [null, [this.validatorsService.integerValidator({ min: 0 }), Validators.maxLength(10)]],
	userId: [null, [Validators.required, Validators.maxLength(50), this.validatorsService.integerValidator()]],
	contactNumber: ['', [Validators.maxLength(15)]],
	meetingLink: ['', [this.validatorsService.urlValidator(), Validators.maxLength(2000)]],
	venueAddress: ['', [Validators.maxLength(250)]],
	rsvpDate: [formatISO(new Date()), [Validators.required, Validators.maxLength(50), this.dateValidator()]],
	costForMember: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
	costForNonMember: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
	costForStudents: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
	costForWebinar: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
	costForPlusOne: [null, [this.validatorsService.currencyValidator(), Validators.maxLength(10)]],
	exclusiveEvent: [false]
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
		this.basicInfoFormDateSub?.unsubscribe();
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

		// update validator check
		this.updateDateValidators();

		this.filesLoaded = true;
		this.logger.log('basic info form: ', this.basicInfoForm.value);
	}

	resetVariable() {
		this.filesLoaded = false;
	}

	contactChange(ev: any) {
		this.basicInfoForm.controls.contactNumber.setValue(this.contactList.find((a) => ev === a.id)?.mobileNo);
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

	async congressChange(ev: any) {
		if (this.basicInfoForm.value.parentEventId === ev) return;

		this.basicInfoForm.controls.parentEventId.setValue(ev);
		this.logger.log('congress change', this.basicInfoForm.value.parentEventId, 'data', this.basicInfoForm.value);

		this.selectedCongress = this.congressList.find((a) => this.basicInfoForm.value.parentEventId === a.id);

		if (this.selectedCongress && this.basicInfoForm.value.parentEventId) {
			if (
				await this.popupHelper.showConfirmReturnTrueFalse(
					'Copy details.',
					'Do you want to copy the details from the parent event?',
					'Yes',
					'No'
				)
			) {
				// update values to be the same as the parent event
				this.basicInfoForm.controls.userId.setValue(this.selectedCongress?.userId);
				this.basicInfoForm.controls.contactNumber.setValue(
					this.contactList.find((a) => this.basicInfoForm.value.userId === a.id)?.mobileNo
				);

				// set dates
				this.basicInfoForm.controls.startDate.setValue(this.selectedCongress.startDate);
				this.basicInfoForm.controls.endDate.setValue(this.selectedCongress.endDate);
				this.basicInfoForm.controls.rsvpDate.setValue(this.selectedCongress.rsvpDate);

				this.basicInfoForm.controls.startDate.markAsTouched();
				this.basicInfoForm.controls.endDate.markAsTouched();
				this.basicInfoForm.controls.rsvpDate.markAsTouched();
				// set address
				this.basicInfoForm.controls.venueAddress.setValue(this.selectedCongress.venueAddress);
			}
		} else {
			this.selectedCongress = null;
		}

		// update validator check
		this.updateDateValidators();
	}

	updateDateValidators() {
		this.basicInfoForm.controls.startDate.updateValueAndValidity({ emitEvent: false });
		this.basicInfoForm.controls.endDate.updateValueAndValidity({ emitEvent: false });
		this.basicInfoForm.controls.rsvpDate.updateValueAndValidity({ emitEvent: false });
		this.basicInfoForm.controls.startDate.markAsTouched();
		this.basicInfoForm.controls.endDate.markAsTouched();
		this.basicInfoForm.controls.rsvpDate.markAsTouched();
	}

	dateValidator(selector?: dateValidatorType, lessThan: boolean = true): ValidatorFn {
		return (control: AbstractControl): ValidationErrors | null => {
			const value: string = control.value;

			let date = this.basicInfoForm?.value?.endDate;
			if (selector === 'congressStartDate') {
				date = this.selectedCongress?.startDate;
			} else if (selector === 'congressEndDate') {
				date = this.selectedCongress?.endDate;
			} else if (selector === 'congressRSVPDate') {
				date = this.selectedCongress?.rsvpDate;
			}

			if (!value || !validator.isISO8601(value) || !date) {
				return null;
			}

			// Check if date is provided
			let valid: Boolean;
			if (date) {
				const date1 = new Date(value);
				const date2 = new Date(date);

				if (lessThan) {
					valid = date1 <= date2;
				} else {
					valid = date1 >= date2;
				}
			}

			return valid ? null : { dateValidatorError: true };
		};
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

		if (!allowedFileTypes.includes(file.type)) {
			return this.popupHelper.showToast('Invalid file type: ' + file.type, 'danger');
		}

		// clear file input so that the same file can be uploaded again
		ev.target.value = null;
		// upload file
		this.eventService.postUpdatedAttendedList(this.basicInfoForm.value.id, file).catch((error) => {
			if (error?.error?.result?.length > 0) {
				this.errorList = error?.error?.result;
			}
		});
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
	onExclusiveEventChange(event: any) {
	const isExclusive = event.detail.checked;
	this.basicInfoForm.controls.exclusiveEvent.setValue(isExclusive);
}
}
