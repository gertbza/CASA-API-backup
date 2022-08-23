import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { memberObjects, MemberService, roleType } from '@services/memeber.service';
import { AddBulkMemberComponent } from './add-bulk-member/add-bulk-member.component';
import { AddMemberComponent } from './add-member/add-member.component';
import { MemberRolesComponent } from './member-roles/member-roles.component';

@Component({
	selector: 'app-members',
	templateUrl: './members.page.html',
	styleUrls: ['./members.page.scss'],
})
export class MembersPage implements OnInit {
	memberRoles: Array<any> = [];
	memberStatus: Array<any> = [];
	memberList: memberObjects[] = [];
	filterMemberList: memberObjects[] = [];
	public searchField: FormControl;
	noSearchRes: boolean = false;

	constructor(
		private router: Router,
		private popoverController: PopoverController,
		public authGuard: AuthGuard,
		public logger: LoggerService,
		private memberService: MemberService
		) {
		this.searchField = new FormControl('');
	}

	async ngOnInit() {
		this.memberStatus = this.getMemberStatus();
		await this.getMemberList();
		let searchTerm$ = this.searchField.valueChanges;
		this.filterMemberList = this.memberList;
		searchTerm$.subscribe((res) => {
			this.searchMember(res); 
		});
		this.searchMember('')
	}

	searchMember(term: string) {
		let query = term.toLowerCase();
		this.filterMemberList = this.memberList.filter(
			(mem) => mem.fname.toLowerCase().indexOf(query) >= 0 || mem.lname.toLowerCase().indexOf(query) >= 0
		);
		if (term.length < 1) {
			this.filterMemberList = this.memberList;
			return;
		}

		if (this.filterMemberList.length === 0) {
			this.noSearchRes = true;
			return;
		}
		this.noSearchRes = false;
		return this.filterMemberList;
	}

	searchWithMemberStatus(mem) { 
		let availableStatus = null;
		for (let index = 0; index < mem.status.length; index++) {
			if (mem.status[index].isChecked) {
				availableStatus = mem.status[index];
				break;
			}
			
		} 
		return availableStatus;
	}

	searchWithMemberRole(mem) {  
		let availableRole = null;
		for (let index = 0; index < mem.roles.length; index++) {
			if (mem.roles[index].role) {
				availableRole = mem.roles[index];
				//break;
			}
			
		} 
		return availableRole;
	}

	async getMemberList() {
		this.memberList = await this.memberService.getAllMembers();
	}

	getMemberRoles() {}

	getMemberStatus() {
		let status = [
			{
				id: 0,
				status: 'Verified',
				isChecked: true,
			},
			{
				id: 1,
				status: 'Suspended',
				isChecked: false,
			},
		];

		return status;
	}

	async addMember() {
		const popover = await this.popoverController.create({
			component: AddMemberComponent,
			translucent: true,
			backdropDismiss: false,
			cssClass: 'popover-width-large-with-transform',
		});

		await popover.present();

		const data: any = await popover.onDidDismiss();
		this.memberList.push({
			councilRegistrationNo: data.data.member.councilRegNum,
			email: data.data.member.email,
			fname: data.data.member.fname,
			mobileNo: data.data.member.mobileNum,
			lname: data.data.member.surname,
			title: data.data.member.title,
			id: Math.floor(Math.random() * 100),
		});
	}

	async bulkUpload() {
		const popover = await this.popoverController.create({
			component: AddBulkMemberComponent,
			translucent: true,
			backdropDismiss: false,
			cssClass: 'popover-width-large-with-transform',
		});

		await popover.present();
	}

	async assignRoles(member, idx) {
		const popover = await this.popoverController.create({
			component: MemberRolesComponent,
			translucent: true,
			componentProps: { member: member },
			backdropDismiss: false,
			cssClass: 'popover-width-medium',
		});

		await popover.present();

		const data: any = await popover.onDidDismiss(); 
	}
}

export interface IMember {
	name: string;
	surname: string;
	status: IMemberStatus[];
	memberID: any;
	roles: IMemberRole[];
}

export interface IMemberStatus {
	id: any;
	status: string;
	checked: boolean;
}

export interface IMemberRole {
	id: any;
	name: string;
}
