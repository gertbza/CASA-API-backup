import { Component, OnInit } from '@angular/core';
import { NavParams, PopoverController } from '@ionic/angular';

@Component({
	selector: 'app-member-roles',
	templateUrl: './member-roles.component.html',
	styleUrls: ['./member-roles.component.scss'],
})
export class MemberRolesComponent implements OnInit {
	activateBack = false;
	path: string = 'true';
	memberData: any;
	roles = [];
	selectedRoles: Array<any> = [];
	constructor(private popCtrl: PopoverController, public navParams: NavParams) {
		const key1 = this.navParams.get('member');
		this.memberData = key1;
	}

	ngOnInit() {
		this.roles = [
			{
				roleId: 0,
				role: 'Engineer',
				checked: false,
			},
			{
				roleId: 1,
				role: 'CASA Management',
				checked: false,
			},
			{
				roleId: 2,
				role: 'Stock Manager',
				checked: false,
			},
		];
		for (let index = 0; index < this.memberData.roles.length; index++) {
			for (let j = 0; j < this.roles.length; j++) {
				if (this.memberData.roles[index].roleId === this.roles[j].roleId) {
					this.roles[j].checked = true;
				}
			}
		}
	}

	roleChange(evt) { 
    this.memberData.roles.push(evt);
		// for (let index = 0; index < this.memberData.roles.length; index++) {
		// 	if (this.memberData.roles[index].roleId !== evt.roleId) {
    //     console.log(this.memberData.roles[index].roleId === evt.roleId)
        
		// 	} else {
		// 		this.memberData.roles.splice(index, 1);
		// 	}
		// }
	}
	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	save(sendSave) {
		this.popCtrl.dismiss({ updatedMember: sendSave, member: this.memberData });
	}
}
