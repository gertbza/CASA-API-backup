import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { PopoverController } from '@ionic/angular';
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
	memberList: Array<any> = [];
	filterMemberList: Array<any> = [];
	public searchField: FormControl;
	noSearchRes: boolean = false;

	constructor(
		private router: Router,
		private popoverController: PopoverController,
		public authGuard: AuthGuard
		) {
		this.searchField = new FormControl('');
	}

	ngOnInit() {
		this.memberStatus = this.getMemberStatus();
		this.memberList = this.getMemberList();
		let searchTerm$ = this.searchField.valueChanges;
		this.filterMemberList = this.memberList;
		searchTerm$.subscribe((res) => {
			this.searchMember(res); 
		});
	}

	searchMember(term: string) {
		let query = term.toLowerCase();
		this.filterMemberList = this.memberList.filter(
			  (mem) => mem.name.toLowerCase().indexOf(query) >= 0 || mem.surname.toLowerCase().indexOf(query) >= 0 ||
			this.searchWithMemberStatus(mem).status.toLowerCase().indexOf(query) >= 0 || this.searchWithMemberRole(mem).role.toLowerCase().indexOf(query) >= 0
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

	getMemberList() {
		let members = [
			{
				name: 'Brielle',
				surname: 'Rodrigues',
				status: this.memberStatus,
				memberID: 1,
				roles: [
					{
						roleId: 0,
						role: 'Manager',
					},
				],
			},

			{
				name: 'Tritston',
				surname: 'Obby',
				status: [	{
					id: 0,
					status: 'Verified',
					isChecked: false,
				},
				{
					id: 1,
					status: 'Suspended',
					isChecked: true,
				},],
				memberID: 111,
				roles: [
					{
						roleId: 0,
						role: 'Engineer',
					},
				],
			},

			{
				name: 'Marius',
				surname: 'Steyn',
				status: [	{
					id: 0,
					status: 'Verified',
					isChecked: false,
				},
				{
					id: 1,
					status: 'Suspended',
					isChecked: true,
				},],
				memberID:45,
				roles: [
					{
						roleId: 0,
						role: 'Human Capital Lead',
					},
				],
			},
		];
		return members;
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
			cssClass: 'popover-width-large',
		});

		await popover.present();

		const data: any = await popover.onDidDismiss();
		this.memberList.push({
			councilRegNum: data.data.member.councilRegNum,
			email: data.data.member.email,
			name: data.data.member.fname,
			mobileNum: data.data.member.mobileNum,
			surname: data.data.member.surname,
			title: data.data.member.title,
			status: this.memberStatus,
			memberID: Math.floor(Math.random() * 100)
		});
	}

	async bulkUpload() {
		const popover = await this.popoverController.create({
			component: AddBulkMemberComponent,
			translucent: true,
			backdropDismiss: false,
			cssClass: 'popover-width-large',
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
		if (data.data.updatedStatus) {
			this.memberList[idx] = data.data.member; 
		}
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
	roleId: any;
	role: string;
}
