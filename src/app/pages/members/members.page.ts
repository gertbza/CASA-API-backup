import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { memberObjects, MemberService, roleType } from '@services/member.service';
import { PopupHelper } from '@utils/popup-helper';
import { AddBulkMemberComponent } from './add-bulk-member/add-bulk-member.component';
import { AddMemberComponent } from './add-member/add-member.component';
import { MemberRolesComponent } from './member-roles/member-roles.component';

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

@Component({
	selector: 'app-members',
	templateUrl: './members.page.html',
	styleUrls: ['./members.page.scss'],
})
export class MembersPage implements OnInit {
	memberList: memberObjects[] = [];
	public searchField: string;
	roles: roleType[] = [];

	constructor(
		private router: Router,
		private popoverController: PopoverController,
		public authGuard: AuthGuard,
		public logger: LoggerService,
		private memberService: MemberService,
		private popupHelper: PopupHelper
	) {}

	async ngOnInit() {}
	async ionViewWillEnter() {
		this.doRefresh(null);
	}

	async doRefresh(ev) {
		// get roles
		this.roles = await this.memberService.getRoles();
		// get members
		this.memberList = await this.memberService.getAllMembers();

		if (ev?.target) {
			ev.target.complete();
		}
	}

// will update the server with newly selected roles
async roleChange(member) {
	this.logger.log('member', member);

	//if nothing is selected
	if (member?.roles?.length === 0) {
		this.popupHelper.showToast('Please select a role', 'warning');
		return;
	}

	let currentUserRoles = await this.memberService.getUserRolesById(member.id);

	if(currentUserRoles.length > 0) {
		for (let i = 0; i < currentUserRoles.length; i++) {
			let roleId = currentUserRoles[i]['id'];
			await this.memberService.deleteUserRole(member.id, roleId);
		}
	}
	

	this.logger.log('member roles', member.roles);
	this.logger.log('current user roles', currentUserRoles);

	for (let i = 0; i < member.roles.length; i++) {
		let roleId = member.roles[i]['id'];

			await this.memberService.addUserRole(member.id, roleId);
			return;
	}


	// if (rolesToAdd.length > 0) {
	// 	await this.memberService.addUserRole(member.id, Number(rolesToAdd));
	// 	this.popupHelper.showToast('User roles updated', 'success');
	// }

	// this.refreshUserAndRoles();
}

	// async roleChange(evt, index) {
	// 	// delete unselected roles
	// 	for (const item of this.memberList[index].roles) {
	// 		if (!this.memberList[index].rolesArray.includes(item.id)) {
	// 			await this.memberService.deleteUserRole(this.memberList[index].id, item.id);
	// 		}
	// 	}

	// 	//add new selected roles
	// 	for (const item of this.memberList[index].rolesArray) {
	// 		if (!this.memberList[index].roles.some((e) => e.id === item)) {
	// 			await this.memberService.addUserRole(this.memberList[index].id, item);
	// 		}
	// 	}

	// 	// update ordinal list
	// 	this.memberList[index].roles = this.memberList[index].rolesArray.map((role) => ({ id: role }));

	// 	this.popupHelper.showToast("Successfully updated member's roles", 'success');
	// }

	async searchMember(ev: any) {
		this.memberList = await this.memberService.getAllMembers(ev?.detail?.value);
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
			roles: [],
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
}
