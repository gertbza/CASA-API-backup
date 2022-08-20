import { Component, OnInit } from '@angular/core';
import { NavParams, PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { MemberService, roleType } from '@services/memeber.service';
import { memberObjects } from '../members.page';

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
	constructor(
		private popCtrl: PopoverController, 
		public navParams: NavParams,
		public memberService: MemberService,
		public logger: LoggerService
		){
		const key1 = this.navParams.get('member');
		this.memberData = key1;
	}

	async getRoles(){
		this.roles = await this.memberService.getRoles()
		// for(const role of roleList){
		// 	this.roles.push(role)
		// }
	}
	
	ngOnInit() {
		this.getRoles();
		this.logger.log('roles here',this.roles)
		for (let index = 0; index < this.memberData.roles.length; index++) {
			for (let j = 0; j < this.roles.length; j++) {
				if (this.memberData.roles[index].id === this.roles[j].id) {
					this.roles[j].checked = true;
				}
			}
		}
	}

	roleChange(evt) { 
		if(!this.memberData.roles.some(e=> e.name == evt.name)){
			this.memberData.roles.push(evt);
			this.logger.log('roles......', this.memberData.roles[0]);
		}
		else{
			this.logger.log('role...........already assigned')
		}
    	
		
	}
	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	save(sendSave) {
		this.popCtrl.dismiss({ updatedStatus: sendSave, popResult: this.memberData });
	}
}
