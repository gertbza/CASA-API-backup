import { Component, OnInit } from '@angular/core';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';
import { PopupHelper } from '@utils/popup-helper';
import { Validators, FormBuilder, FormGroup } from '@angular/forms';
import { IpersonalInformation } from '@pages/profile-edit/personal-info/personal-info.component';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-profile-view',
	templateUrl: './profile-view.page.html',
	styleUrls: ['./profile-view.page.scss'],
})
export class ViewProfileReadOnlyPage implements OnInit {
	userProfile = {
		myphoto: '',
		// myphoto: "/assets/shell.png"
	};

	personalInfo: IpersonalInformation = {
		email: null,
		fname: null,
		id: null,
		lname: null,
		profile: {
			fullNames: null,
			id: null,
			idNumber: null,
			incomeTaxNumber: null,
			mobileNumber: null,
			ownEquipment: null,
			ownPpe: null,
			passportNumber: null,
			// profilePhotoId: null,
			resAddr: null,
			saResident: null,
			telNumber: null,
			title: null,
			typDailyRate: null,
			typHourlyRate: null,
			typMonthlyRate: null,
			typWeeklyRate: null,
			workPermit: null,
		},
	};

	//   skills: any = [];
	personalInformationForm: FormGroup;
	request: any;

	experiences: any;
	affiliations: any;
	qualifications: any;
	supportingDocs: any;

	constructor(
		private _api: ApiGatewayService,
		private popUp: PopupHelper,
		private formBuilder: FormBuilder,
		private globalsService: GlobalsService,
		private logger: LoggerService
	) {
		this.personalInformationForm = this.formBuilder.group({
			title: ['', Validators.required],
			fullnames: ['', Validators.required],
			// name: ['', Validators.required],
			surname: ['', Validators.required],
			preferredName: ['', Validators.required],
			mobileNumber: [''],
			idNumber: [''],
			incomeTaxNumber: [''],
			ownEquipment: [''],
			ownPpe: [''],
			passportNumber: [''],
			// profilePhotoId: ['', Validators.required],
			resAddr: [''],
			saResident: [''],
			telNumber: [''],
			typDailyRate: [''],
			typHourlyRate: [''],
			typMonthlyRate: [''],
			typWeeklyRate: [''],
			workPermit: [''],
		});
	}

	async ngOnInit() {
		this.logger.debug('Profile View onInit');
	}

	async ionViewWillEnter() {
		// await this.popUp.showLoading('Loading..');

		this.userProfile = {
			myphoto: '',
			// myphoto: "/assets/shell.png"
		};

		this.globalsService.profileRequest.subscribe(async (request) => {
			this.request = request;
			this.logger.debug('Profile view profileRequest subscription', this.request);
			await this.getCv(this.request);
			await this.getProfilePic(this.request && this.request.profileId ? this.request.profileId : null);
			await this.getProfileDocs();
		});

		// this.popUp.dismissLoading();
	}

	async getProfilePic(profileId?) {
		await this._api.getProfilePic(profileId).subscribe((res) => {
			this.createImageFromBlob(res);
		});
	}

	getCv(request?) {
		this._api.getCv(request).subscribe((res) => {
			this.logger.debug('View profile getCv, res', res);
			this.personalInfo = res.results.profile;
			//   this.skills = res.results.skills.skills;
			//   this.experiences = res.results.experience;
			//   this.affiliations = res.results.affiliations;
			//   this.qualifications = res.results.qualifications
		});
	}

	getProfileDocs() {
		this._api.getProfileDocs().subscribe((res) => {
			this.supportingDocs = res.results;
		});
	}

	async getDocument(docId: number) {
		await this._api.getProfileDocs(docId);
	}

	createImageFromBlob(image: Blob) {
		let reader = new FileReader();
		reader.addEventListener(
			'load',
			() => {
				this.userProfile.myphoto =
					'data:image/jpg;base64' + reader.result.toString().substring(reader.result.toString().indexOf(','));
			},
			false
		);

		if (image) {
			reader.readAsDataURL(image);
		}
	}

	ionViewWillLeave() {
		let request = {
			profileId: this.globalsService.configData.userId,
			referrer: '',
			referrerId: null,
		};
		this.logger.debug('Profile view page ionViewWillLeave', request);
		this.globalsService.profileRequest.next(request);
	}
}
