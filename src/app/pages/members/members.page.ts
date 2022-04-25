import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'app-members',
	templateUrl: './members.page.html',
	styleUrls: ['./members.page.scss'],
})
export class MembersPage implements OnInit {
	memberRoles: Array<any> = [];
	memberStatus: Array<any> = [];
	memberList: Array<any> = [];
  public form = [
    { val: 'Pepperoni', isChecked: true },
    { val: 'Sausage', isChecked: false },
    { val: 'Mushroom', isChecked: false }
  ];
	constructor() {}

	ngOnInit() {
		this.memberList = this.getMemberList();
		this.memberStatus = this.getMemberStatus();
	}

	getMemberList() {
		let members = [
			{
				name: 'Brielle',
				surname: 'Rodrigues',
			},
			{
				name: 'Ellias',
				surname: 'Podk',
			},
			{
				name: 'Robert',
				surname: 'Kings',
			},
			{
				name: 'Beatrice',
				surname: 'Obby',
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
			},
			{
				id: 1,
				status: 'Suspended',
			},
		];

		return status;
	}

	addMember() {}
	bulkUpload() {}
  assignRoles(){}
}
