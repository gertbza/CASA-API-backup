import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { MemberService, roleType } from '@services/memeber.service';
import { AddBulkMemberComponent } from './add-bulk-member/add-bulk-member.component';
import { AddMemberComponent } from './add-member/add-member.component';
import { MemberRolesComponent } from './member-roles/member-roles.component';



export interface memberObjects {
	id: number;
	name: string,
	surname: string,
	status:any[],
	roles: roleType[]
}
@Component({
	selector: 'app-members',
	templateUrl: './members.page.html',
	styleUrls: ['./members.page.scss'],
})
export class MembersPage implements OnInit {
	memberRoles: Array<any> = [];
	memberStatus: Array<any> = [];
	memberList: Array<memberObjects> = [];
	filterMemberList: Array<any> = [];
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
		let members: memberObjects[] = [
			{
				name: 'Brielle',
				surname: 'Rodrigues',
				status: this.memberStatus,
				id: 4,
				roles: []
			}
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
			// councilRegNum: data.data.member.councilRegNum,
			// email: data.data.member.email,
			name: data.data.member.fname,
			// mobileNum: data.data.member.mobileNum,
			surname: data.data.member.surname,
			// title: data.data.member.title,
			status: this.memberStatus,
			id: Math.floor(Math.random() * 100),
			roles: []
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
		const tempVar = this.memberList[idx].roles;
		this.logger.log('roles.....returned object 1',tempVar)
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
			this.logger.log('roles.....returned object', this.memberList[idx], data.data.popResult, tempVar)
			//delete unselected roles
			for(const role of this.memberList[idx].roles){
				if(!data.data.popResult.roles.some(e=> e.name == role.name)){
					this.memberService.deleteUserRole(this.memberList[idx].id, role.id)
				}
			}
			//add the new roles
			for(const role of data.data.popResult.roles){
				if(!this.memberList[idx].roles.some(e=> e.name == role.name)){
					this.memberService.addUserRole(this.memberList[idx].id, role.id)
				}
            }
			//assign to avoid apii call
			// this.memberList[idx] = data.data.member; 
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
	id: any;
	name: string;
}
