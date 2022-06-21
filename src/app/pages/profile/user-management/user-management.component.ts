import { LoggerService } from '@services/logger.service';
import { ProfileService } from './../../../../services/profile.service';
import { Component, OnInit, Input, SimpleChanges } from '@angular/core';

@Component({
	selector: 'app-user-management',
	templateUrl: './user-management.component.html',
	styleUrls: ['./user-management.component.scss'],
})
export class UserManagementComponent implements OnInit {
	@Input() reloadPageData: boolean;

	searchText = '';

	constructor(public profileService: ProfileService, private logger: LoggerService) {}

	ngOnInit() {}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			this.doRefresh(false);
		}
	}

	async doRefresh(ev) {
		// get all users
		await this.profileService.getAllUsers();
		// get all users all User Roles
		await this.profileService.getAllUserRoles();
		this.profileService.dataLoaded = true;
	}

	// will update the server with newly selected roles
	roleChange(roles) {
		this.logger.log('this is a test ', roles);
		// .....Call function to update role on server
		// ....say if it was a fail or success
		// reload data
		// this.doRefresh(false);
	}
}
