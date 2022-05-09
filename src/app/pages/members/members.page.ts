import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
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

	constructor(private router: Router, private popoverController: PopoverController) {
		this.searchField = new FormControl('');
	}

	ngOnInit() {
		this.memberStatus = this.getMemberStatus();
		this.memberList = this.getMemberList();
		let searchTerm$ = this.searchField.valueChanges;
		this.filterMemberList = this.memberList;
		searchTerm$.subscribe((res) => {
			this.searchMember(res);
			console.log(this.searchMember(res));
		});
	}

	searchMember(term: string) {
		let query = term.toLowerCase();
		this.filterMemberList = this.memberList.filter(
			(mem) => mem.name.toLowerCase().indexOf(query) >= 0 || mem.surname.toLowerCase().indexOf(query) >= 0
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
						role: 'Engineer',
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
			tittle: data.data.member.tittle,
			status: this.memberStatus,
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
		console.log(data);
		if (data.data.updatedStatus) {
			this.memberList[idx] = data.data.member;
			console.log(this.memberList);
		}
	}
}
