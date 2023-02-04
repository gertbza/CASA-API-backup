import { Component, OnInit } from '@angular/core';
import { NavParams, PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { memberObjects, MemberService, roleType } from '@services/member.service';

@Component({
	selector: 'app-member-roles',
	templateUrl: './member-roles.component.html',
	styleUrls: ['./member-roles.component.scss'],
})
export class MemberRolesComponent implements OnInit {
	activateBack = false;
	path: string = 'true';
	memberData: memberObjects;
	roles: any[] = [];
	selectedRoles: Array<any> = [];
	userRoles: any = [];
	oldData: any = [];
	checked: boolean[] = [];
	constructor(
		private popCtrl: PopoverController,
		public navParams: NavParams,
		public memberService: MemberService,
		public logger: LoggerService
	) {
		const key1 = this.navParams.get('member');
		this.memberData = key1;
	}

	async getRoles() {
		this.roles = await this.memberService.getRoles();
	}

	async ngOnInit() {
		await this.getRoles();
		this.userRoles = await this.memberService.getUserRolesById(this.memberData.id);
		this.oldData = [];
		for (const item of this.userRoles) {
		}
		for (let index = 0; index < this.userRoles.length; index++) {
			for (let j = 0; j < this.roles.length; j++) {
				if (this.userRoles[index].id === this.roles[j].id) {
					this.roles[j].checked = true;
				}
			}
		}
		for (const item of this.roles) {
			if (this.userRoles.some((e) => e.id == item.id)) {
				this.checked.push(true);
			} else {
				this.checked.push(false);
			}
		}
		for (let i: number = 0; i < this.checked.length; i++) {
			if (this.checked[i]) {
				this.oldData[i] = 1;
			} else {
				this.oldData[i] = 0;
			}
		}
	}

	roleChange(evt, index) {
		this.checked[index] = !this.checked[index];
	}
	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	save(sendSave) {
		if (sendSave) {
			// delete unselected roles
			for (let i: number = 0; i < this.roles.length; i++) {
				if (this.checked[i] == true && this.oldData[i] == 1) {
					this.memberService.deleteUserRole(this.memberData.id, this.roles[i].id);
				}
			}
			//add the new roles
			for (let i: number = 0; i < this.roles.length; i++) {
				if (this.checked[i] == true && this.oldData[i] == 0) {
					this.memberService.addUserRole(this.memberData.id, this.roles[i].id);
				}
			}
			// assign to avoid apii call
			this.getRoles();
		}
		this.popCtrl.dismiss({ updatedStatus: sendSave, popResult: this.memberData });
	}
}
