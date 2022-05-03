import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { PopoverController } from '@ionic/angular';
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

	constructor(private router:Router,
		private popoverController: PopoverController) {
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
			},
			{
				name: 'Ellias',
				surname: 'Podk',
				status: this.memberStatus,
			},
			{
				name: 'Robert',
				surname: 'Kings',
				status: this.memberStatus,
			},
			{
				name: 'Beatrice',
				surname: 'Obbie',
				status: this.memberStatus,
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

	addMember() {}
	bulkUpload() {}
	async assignRoles(member) {

		///
		// this.router.navigate(['app/tabs/members/member-roles']) 

		
		const popover = await this.popoverController.create({
			component: MemberRolesComponent,
			translucent: true,
			componentProps: { member:member },
			backdropDismiss:false
		});

		await popover.present();

		const data: any = await popover.onDidDismiss();
	}
}
