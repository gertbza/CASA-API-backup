import { ScannerHelper } from '@utils/scanner-helper';
import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { ActivatedRoute, Router } from '@angular/router';
import { NGXLogger } from 'ngx-logger';
import { PopupHelper } from '@utils/popup-helper';
import { ScannerHelper } from '@utils/scanner-helper';

@Component({
	selector: 'app-events',
	templateUrl: './events.page.html',
	styleUrls: ['./events.page.scss'],
})
export class EventsPage implements OnInit {
	public searchTextPAST: any = '';
	public searchTextPLANNED: any = '';
	public showRibbons: boolean = false;

	public exampleSearch = [
		{
			event_name: 'Clinical Management of Cervical Radiculopathy',
			date: '8 Sept 2022',
			meeting_id: 0,
			RSVP_code: 112,
			flag: {
				id: 0,
				status: 'Completed',
				html_colour: 'var(--ion-color-success)',
			},
		},

		{
			event_name: 'The laws that bind us',
			date: '8 Sept 2022',
			meeting_id: 0,
			RSVP_code: 112,
			flag: {
				id: 0,
				status: 'Planning',
				html_colour: 'var(--ion-color-warning)',
			},
		},
	];

	buttonArray: Array<buttonRowObj> = [
		{
			id: 'RSVP',
			icon: 'reader-outline',
			name: 'Register <br />/RSVP',
			authIndex: '',
			routerLink: 'app/tabs/messages',
			excludedStatues: [],
		},
		{
			id: 'Authenticator',
			icon: 'barcode-outline',
			name: 'Attendance',
			authIndex: '',
			routerLink: '',
			excludedStatues: [],
		},
		{
			id: 'AttendanceDownload',
			icon: 'download-outline',
			name: 'Material <br />Download',
			authIndex: '',
			routerLink: 'app/tabs/messages',
			excludedStatues: [],
		},
		{
			id: 'Certificate',
			icon: 'folder-outline',
			name: 'CPD <br />Certificate',
			authIndex: '',
			routerLink: 'app/tabs/messages',
			excludedStatues: [],
		},
		// {
		// 	id: 'Certificate 1',
		// 	icon: 'folder-outline',
		// 	name: 'CPD <br />Certificate',
		// 	authIndex: '',
		// 	routerLink: 'app/tabs/messages',
		// 	excludedStatues: [],
		// },
		// {
		// 	id: 'Certificate 2',
		// 	icon: 'folder-outline',
		// 	name: 'CPD <br />Certificate',
		// 	authIndex: '',
		// 	routerLink: 'app/tabs/messages',
		// 	excludedStatues: [],
		// },
	];

  	constructor(
		private datePipe: DatePipe,
		private router: Router,
		public logger: NGXLogger,
		private popupHelper: PopupHelper,
		private scannerHelper: ScannerHelper
	) {}

 	ngOnInit() {
 	}

	buttonRowClick(ev, stateData) {
		if (ev.clickedButtonData.id === 'Authenticator') {
			// TODO for the scanner helper the boolean variable needs to change based on if the user is going into the event or leaving the event
			let scanResult = this.scannerHelper.scanBarcodeUsingCameraForAttendance(stateData.meeting_id, true);
		} else if (ev.clickedButtonData.routerLink) {
			this.router.navigate([ev.clickedButtonData.routerLink], {
				state: stateData,
			});
		}
 	}

	eventClick(ev) {
		this.logger.log('MARK EVENT', ev);
		this.logger.log('MARK EVENT', ev.target);
		this.logger.log('MARK EVENT', ev);
	}

	// openQRScanner() {
	// 	this.scannerHelper.scanBarcodeUsingCamera(1, true);
	// }



}
