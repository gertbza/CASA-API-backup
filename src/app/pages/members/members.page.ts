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
	roles: any[] = [];
	userRoles: any = [];
	originalData: any[] = [];
	rolesIds: any[] = [];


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

		//deal with getting the roles
		await this.getRoles();
		// this.userRoles = await this.memberService.getUserRolesById(this.memberData.id);
		// this.oldData = [];
		// for(const item of this.userRoles){

		// }
		// for (let index = 0; index < this.userRoles.length; index++) {
		// 	for (let j = 0; j < this.roles.length; j++) {
		// 		if (this.userRoles[index].id === this.roles[j].id) {
		// 			this.roles[j].checked = true;
		// 		}
		// 	}
		// }
		// for(const item of this.roles){
		// 	if(this.userRoles.some(e=>e.id == item.id)){
		// 		this.checked.push(true)
		// 	}
		// 	else{
		// 		this.checked.push(false)
		// 	}
		// }
		// for(let i:number=0;i<this.checked.length; i++){
		// 	if(this.checked[i]){
        //         this.oldData[i] = 1
        //     }
		// 	else{
		// 		this.oldData[i] = 0
		// 	}

		// }
	}

	async getRoles(){
		this.roles = await this.memberService.getRoles();
	}

	userRoleChange(index) {
		this.logger.log('we back on roles..hmmm again...', index);
	}

	async roleChange(evt, index) { 
		// this.logger.log('we back on roles..hmmm again...', evt.detail.value,',', this.originalData., this.memberList[index].id);
		let origionalData1;
		for(let item of this.originalData){
			this.logger.log('getting old roles',item);
			if(item.user == this.memberList[index].id){
				this.logger.log('got old roles',item);
				origionalData1 = item;
				break;
			}
		}
		this.logger.log('we back on roles..hmmm again...', evt.detail.value,',', origionalData1, this.memberList[index].id);

		this.logger.log('old roles', origionalData1);
		this.logger.log('roles', origionalData1.roles.length == 0, origionalData1.roles.length)
		if(origionalData1.roles.length == 0){
			//its just empty add new roles
			for(const item of evt.detail.value){
				this.logger.log('adding new roles on empty list', item);
				let result = this.memberService.addUserRole(this.memberList[index].id,item);
			}
		}
		else{
			// delete unselected roles
			for(const item of origionalData1.roles){
				this.logger.log('deleting role', item.id, origionalData1, !evt.detail.value.some(e=> e == item.id));
				if(!evt.detail.value.some(e=> e == item.id)){
					await this.memberService.deleteUserRole(this.memberList[index].id,item.id);
				}
			}

			//add new seleccted roles
			for(const item of evt.detail.value){
				if(!origionalData1.roles.some(e=> e.id == item)){
					this.logger.log('adding role', item);
					await this.memberService.addUserRole(this.memberList[index].id,item);
				}
			}
		}
		await this.getMemberList();
	}

	async getUserRoles(index){
		let list = await this.memberService.getUserRolesById(this.memberList[index].id);

		//to be selected
		for(const item of list){
			this.rolesIds[index].push(item.id)
		}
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
		this.originalData = [];
		for(let item of this.memberList){
			let list = await this.memberService.getUserRolesById(item.id);
			this.originalData.push({
				user: item.id,
				roles : list
			})
			item.roles = [];
			this.logger.log('adding role for', item.roles);
			for(let item2  of list){
				item.roles.push(item2.id);
			}
			this.logger.log('role added', item);
		}
		this.logger.log('original role data', this.originalData)
	}

	// getMemberRolesAsString(index) {
	// 	let roles = '';
	// 	for(const item of this.memberList[index].roles){
	// 		roles += item+ ', ';
	// 	}
	// 	this.logger.log('roles here......',this.memberList[index].id, roles);
	// 	return roles; 
	// }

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
			roles: []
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
