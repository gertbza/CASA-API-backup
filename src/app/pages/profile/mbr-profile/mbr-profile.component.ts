import { ValidatorsService } from 'app/core/services/validators.service';
import { LoggerService } from '@services/logger.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Component, OnInit, Input, SimpleChanges, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { ProfileService } from '@services/profile.service';

@Component({
	selector: 'app-mbr-profile',
	templateUrl: './mbr-profile.component.html',
	styleUrls: ['./mbr-profile.component.scss'],
})
export class MbrProfileComponent implements OnInit {
	@Input() reloadPageData: boolean;
	@ViewChild('imageChooser') filePickerRef: ElementRef<HTMLInputElement>;

	mbrFrom: FormGroup;
	dataLoaded = false;
	chosenPic: any = '';

	public customOptions: any = {
		buttons: [
			{
				text: 'Clear',
				handler: () => (this.variables.monHoursFrom = null),
			},
			{
				text: 'Cancel',
				role: 'cancel',
				// handler: () => ,
			},
			{
				text: 'Save',
				role: 'done',
				handler: (data: any) => console.log(data),
			},
		],
	};

	variables = {
		latLong: '',

		monHoursTo: '',
		monHoursFrom: '',

		tueHoursTo: '',
		tueHoursFrom: '',

		wedHoursTo: '',
		wedHoursFrom: '',

		thuHoursTo: '',
		thuHoursFrom: '',

		friHoursTo: '',
		friHoursFrom: '',

		satHoursTo: '',
		satHoursFrom: '',

		sunHoursTo: '',
		sunHoursFrom: '',

		logo: '',

		// save initial values
		init: function () {
			var origValues = {};
			for (var prop in this) {
				if (this.hasOwnProperty(prop) && prop != 'origValues') {
					origValues[prop] = this[prop];
				}
			}
			this.origValues = origValues;
		},
		// restore initial values
		reset: function () {
			for (var prop in this.origValues) {
				this[prop] = this.origValues[prop];
			}
		},
	};

	constructor(
		public formBuilder: FormBuilder,
		private logger: LoggerService,
		private validatorsService: ValidatorsService,
		public profileService: ProfileService,
		private _cdr: ChangeDetectorRef
	) {
		this.mbrFrom = this.formBuilder.group({
			mbr_name: ['', [Validators.maxLength(50)]],

			description: ['', [Validators.maxLength(5000)]],
			address: ['', [Validators.maxLength(250)]],
			lat: ['', [Validators.maxLength(20)]],
			long: ['', [Validators.maxLength(20)]],

			tel_no: ['', [Validators.pattern(validatorsService.REGEX_MOBILE), Validators.maxLength(25)]],

			email: ['', [Validators.pattern(validatorsService.REGEX_EMAIL), Validators.maxLength(50)]],

			web_url: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(50)]],
			facebook_link: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(50)]],
			twitter_link: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(50)]],
			pinterest_link: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(50)]],
			instagram_link: ['', [Validators.pattern(validatorsService.REGEX_URL), Validators.maxLength(50)]],

			hours_mon: ['', [Validators.maxLength(50)]],
			hours_tue: ['', [Validators.maxLength(50)]],
			hours_wed: ['', [Validators.maxLength(50)]],
			hours_thu: ['', [Validators.maxLength(50)]],
			hours_fri: ['', [Validators.maxLength(50)]],
			hours_sat: ['', [Validators.maxLength(50)]],
			hours_sun: ['', [Validators.maxLength(50)]],

			manufacturerIds: [[], [Validators.maxLength(20)]],
			warranty: [false, [Validators.maxLength(20)]],
			structural: [false, [Validators.maxLength(20)]],
		});
	}

	ngOnInit() {
		this.variables.init();
	}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			this.variables.reset();
			this.onPageLoad();
			this.dataLoaded = true;
		}
	}

	onPageLoad() {
		// load user information on page load
		this.mbrFrom.patchValue(this.profileService.getUserProfile);
	}

	// this function saves the address and the lat long to the forms variable
	address(ev) {
		this.mbrFrom.controls['address'].setValue(ev['formatted_address']);
		this.mbrFrom.controls['lat'].setValue(ev.geometry.location.lat());
		this.mbrFrom.controls['long'].setValue(ev.geometry.location.lng());
		this.variables.latLong = ev.geometry.location.lat() + ',' + ev.geometry.location.lng();
		this._cdr.detectChanges();
	}

	ionViewWillLeave() {
		this.dataLoaded = false;
	}

	// this function will copy the times from monday to the other days in the
	mondayTimeChange() {
		if (this.variables.tueHoursFrom === '') this.variables.tueHoursFrom = this.variables.monHoursFrom;
		if (this.variables.tueHoursTo === '') this.variables.tueHoursTo = this.variables.monHoursTo;

		if (this.variables.wedHoursFrom === '') this.variables.wedHoursFrom = this.variables.monHoursFrom;
		if (this.variables.wedHoursTo === '') this.variables.wedHoursTo = this.variables.monHoursTo;

		if (this.variables.thuHoursFrom === '') this.variables.thuHoursFrom = this.variables.monHoursFrom;
		if (this.variables.thuHoursTo === '') this.variables.thuHoursTo = this.variables.monHoursTo;

		if (this.variables.friHoursFrom === '') this.variables.friHoursFrom = this.variables.monHoursFrom;
		if (this.variables.friHoursTo === '') this.variables.friHoursTo = this.variables.monHoursTo;
	}

	// this function activates the input file on the html. the function is called by the upload image button
	async uploadImage(ev) {
		this.filePickerRef.nativeElement.click();
	}

	// this function takes the image and then converts it from file to base64
	async saveImage(ev) {
		const file = (ev.target as HTMLInputElement).files[0];
		// change to base64 image
		const reader = new FileReader();
		reader.onload = (res) => {
			// check file type
			if (file.type.includes('image/jpeg') || file.type.includes('image/png')) {
				this.variables.logo = reader.result.toString();
			}
		};
		reader.readAsDataURL(file);
	}

	async submit() {
		// puts all the entered dates into the correct formate
		if (this.variables.monHoursFrom !== '' && this.variables.monHoursTo !== '') {
			console.log(this.variables.monHoursFrom);

			this.mbrFrom.controls['hours_mon'].setValue(
				this.variables.monHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.monHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		if (this.variables.tueHoursFrom !== '' && this.variables.tueHoursTo !== '') {
			this.mbrFrom.controls['hours_tue'].setValue(
				this.variables.tueHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.tueHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		if (this.variables.wedHoursFrom !== '' && this.variables.wedHoursTo !== '') {
			this.mbrFrom.controls['hours_wed'].setValue(
				this.variables.wedHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.wedHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		if (this.variables.thuHoursFrom !== '' && this.variables.thuHoursTo !== '') {
			this.mbrFrom.controls['hours_thu'].setValue(
				this.variables.thuHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.thuHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		if (this.variables.friHoursFrom !== '' && this.variables.friHoursTo !== '') {
			this.mbrFrom.controls['hours_fri'].setValue(
				this.variables.friHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.friHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		if (this.variables.satHoursFrom !== '' && this.variables.satHoursTo !== '') {
			this.mbrFrom.controls['hours_sat'].setValue(
				this.variables.satHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.satHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		if (this.variables.sunHoursFrom !== '' && this.variables.sunHoursTo !== '') {
			this.mbrFrom.controls['hours_sun'].setValue(
				this.variables.sunHoursFrom.split('T')[1].split(':').slice(0, 2).join(':') +
					' - ' +
					this.variables.sunHoursTo.split('T')[1].split(':').slice(0, 2).join(':')
			);
		}

		// upload the form data
		this.logger.log(this.mbrFrom.value);
		await this.profileService.postMBRDetails(this.mbrFrom.value);
	}
}
