import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { ActivatedRoute, Router } from '@angular/router';
import { NGXLogger } from 'ngx-logger';
import { PopupHelper } from '@utils/popup-helper';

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
	  id: 0,
      event_name: "Lekker 123",
      date: "8 Sept 2022",
      meeting_id: 0,
      meeting_link: 'TODO: HYPER LINK',
      flag: {
        id: 0,
        status: "Completed",
        html_colour: "var(--ion-color-success)"
      }
    },    
    
    {
	  id: 1,
      event_name: "Lekker 456",
      date: "8 Sept 2022",
      meeting_id: 0,
      meeting_link: 'https://ionicframework.com/docs/api/router-link',
      flag: {
        id: 0,
        status: "Planning",
        html_colour: "var(--ion-color-warning)"
      }
    },
]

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
			id: 'Attendance',
			icon: 'barcode-outline',
			name: 'Attendance',
			authIndex: '',
			routerLink: 'app/tabs/messages',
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
		private popupHelper: PopupHelper
	) {}

 	ngOnInit() {
 	}

	buttonRowClick(ev, stateData) {
		if (ev.clickedButtonData.routerLink) {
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



}
