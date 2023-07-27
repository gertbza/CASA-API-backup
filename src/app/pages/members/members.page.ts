import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthGuard } from '@guards/auth.guard';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';
import { memberObjects, MemberService, roleType } from '@services/member.service';
import { PopupHelper } from '@utils/popup-helper';
import { AddBulkMemberComponent } from './add-bulk-member/add-bulk-member.component';
import { AddMemberComponent } from './add-member/add-member.component';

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

	page: number = 1;
	rows: number = 40;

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
		this.refreshData(null);
	}

	/**
	 * Refreshes the users list data.
	 * Clears the current users list, resets the page counter and search text, and fetches data again.
	 * @param event The event object of the refresh action. Used to complete the refresh action when data fetch is done.
	 */
	async refreshData(event) {
		this.page = 1;
		this.roles = [];
		this.memberList = [];
		this.searchField = '';

		// get roles
		this.roles = await this.memberService.getRoles();
		// get members
		await this.fetchMembersData();

		if (event?.target) {
			event.target.complete();
		}
	}

	/**
	 * Handles the search functionality.
	 * Clears the current users list, resets the page counter, sets the new search text and fetches data again.
	 * @param event The event object of the search action. Contains the search text.
	 */
	handleSearch(event) {
		this.page = 1;
		this.memberList = [];
		this.searchField = event?.detail?.value ? event?.detail?.value : '';

		this.fetchMembersData();
	}

	/**
	 * Fetches more data when the user scrolls down the page.
	 * Increases the page counter and fetches data again.
	 * @param event The event object of the scroll action. Used to complete the scroll action when data fetch is done.
	 */
	async handleScroll(event) {
		this.page++;
		await this.fetchMembersData();

		event?.target?.complete();
	}

	/**
	 * Fetches data from the API and updates the users list.
	 */
	async fetchMembersData() {
		// get members
		this.memberList.push(...(await this.memberService.getAllMembers(this.searchField, this.page, this.rows)));
	}

	async roleChange(index) {
		// delete unselected roles
		for (const item of this.memberList[index].rolesArray) {
			if (!this.memberList[index].roles.some((obj) => obj.id === item)) {
				await this.memberService.deleteUserRole(this.memberList[index].id, item);
			}
		}

		//add new selected roles
		for (const item of this.memberList[index].roles) {
			if (!this.memberList[index].rolesArray.includes(item.id)) {
				await this.memberService.addUserRole(this.memberList[index].id, item.id);
			}
		}

		// update ordinal list
		this.memberList[index].rolesArray = this.memberList[index].roles.map((role) => role.id);

		this.popupHelper.showToast("Successfully updated member's roles", 'success');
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
			cssClass: 'popover-width-large',
		});

		await popover.present();
	}
}
