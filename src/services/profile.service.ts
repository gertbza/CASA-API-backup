import { PopupHelper } from '@utils/popup-helper';
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GlobalsService } from './globals.service';
import { NGXLogger } from 'ngx-logger';
import { formatDate } from '@angular/common';
import { lastValueFrom } from 'rxjs';

//User Profile Info
export interface UserProfile {
        id: number,
        title: string,
        fname: string,
        lname: string,
        councilRegistrationNo: string,
        email: string,
        mobileNo: string,
}


@Injectable({
	providedIn: 'root',
})
export class ProfileService {
	url = this.globalsService.baseUrl;
	myUser: UserProfile;
	allManufacturers = [];
	allUserRoles = [];
	getUserVehicles: any = [];
	postVehicleResults: any = {};
	getUserInfo: any = {};
	getUserProfile: any = {};
	getUsersResults: any = [];
	displayedUsersResults: any = [];
	postMBRDetailsResults: any = [];

	dataLoaded = false;

	// getUsersResults: any = [];
	// displayedUsersResults: any = [];

	// selectedQuoteIndex: number;
	// dataLoaded = false;

	options = {
		headers: {
			'Content-Type': 'application/json',
			'x-access-token': this.globalsService.configData.tokenKey,
		},
	};

	constructor(
		private logger: NGXLogger,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}
	
	async getMyProfileInfo() {
		try {
			let url = this.globalsService.baseUrl + '/dyn/get-my-profile';
			let info = await lastValueFrom(this.httpClient.get<{ users: UserProfile }>(url));
			this.myUser = info.users
			return this.myUser;
		} catch (error) {
			this.popupHelper.showToast('Failed to load profile data', 'danger');
			this.logger.error('error');
			throw error;
		}
	}









	async getMyVehiclesInfo() {
		try {
			let results = await this.httpClient.get<any>(this.url + '/dyn/get-my-vehicles', this.options).toPromise();
			this.getUserVehicles = results.vehicles;
		} catch (error) {
			this.popupHelper.showToast('Failed to load vehicle data', 'danger');
			throw error;
		}
	}

	// this is used to get all manufactures for the drop down option
	async getAllManufacturers() {
		try {
			let results = await this.httpClient.get<any>(this.url + '/stat/manufacturers', this.options).toPromise();
			this.allManufacturers = results.manufacturers;
		} catch (error) {
			this.popupHelper.showToast('Failed to get manufacturers list', 'danger');
			throw error;
		}
	}

	// this is used to get all user roles for the drop down option
	async getAllUserRoles() {
		try {
			let results = await this.httpClient.get<any>(this.url + '/auth/get-roles', this.options).toPromise();
			this.allUserRoles = results.roles;
		} catch (error) {
			this.popupHelper.showToast('Failed to get manufacturers list', 'danger');
			throw error;
		}
	}

	// this will send vehicle details to the server to be stored
	async postVehicleDetails(vehicleDetails) {
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/dyn/add-vehicle', vehicleDetails, this.options)
				.toPromise();
			// this shows toast depending if vehicle details were successfully stored
			this.postVehicleResults = results.result;
			if (results.result[0] === 1) {
				this.popupHelper.showToast('Successfully updated vehicle details', 'success');
			} else if (results.result[0] === 0 && vehicleDetails.vehicleId !== null) {
				this.popupHelper.showToast('Failed to update vehicle details', 'danger');
			} else {
				this.popupHelper.showToast('Successfully saved vehicle details', 'success');
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to save vehicle details', 'danger');
			throw error;
		}
	}

	// this will remove vehicle details from the server
	async removeVehicle(vehicleId) {
		try {
			let results = await this.httpClient
				.delete<any>(this.url + `/dyn/vehicles/${vehicleId}`, this.options)
				.toPromise();
			// this shows toast depending if vehicle details were successfully removed
			this.postVehicleResults = results.result;
			if (results.result === 1) {
				this.popupHelper.showToast('Successfully removed vehicle details', 'success');
				return true;
			} else {
				this.popupHelper.showToast('failed to remove vehicle details', 'danger');
				return false;
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to remove vehicle details', 'danger');
			throw error;
		}
	}

	// this will send profile details to the server to be stored
	async postUserDetails(profileDetails) {
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/stat/user', profileDetails, this.options)
				.toPromise();
			// this shows toast depending if vehicle details were successfully stored
			this.postVehicleResults = results.result;
			if (results.result[0] === 1) {
				this.popupHelper.showToast('Successfully updated user details', 'success');
			} else if (results.result[0] === 0 && profileDetails.id !== null) {
				this.popupHelper.showToast('Failed to save user details', 'danger');
			} else {
				this.popupHelper.showToast('Successfully saved user details', 'success');
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to save profile details', 'danger');
			throw error;
		}
	}

	async postPersonalDetails(profileDetails) {
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/stat/personal', profileDetails, this.options)
				.toPromise();
			// this shows toast depending if vehicle details were successfully stored
			this.postVehicleResults = results.result;
			if (results.result[0] === 1) {
				this.popupHelper.showToast('Successfully updated personal details', 'success');
			} else if (results.result[0] === 0 && profileDetails.id !== null) {
				this.popupHelper.showToast('Failed to save personal details', 'danger');
			} else {
				this.popupHelper.showToast('Successfully saved personal details', 'success');
			}
		} catch (error) {
			this.popupHelper.showToast('Failed to save profile details', 'danger');
			throw error;
		}
	}

	// this will send MBR  details to the server to be stored
	async postMBRDetails(profileDetails) {
		try {
			let results = await this.httpClient
				.post<any>(this.url + '/stat/add-mbr', profileDetails, this.options)
				.toPromise();
			// this shows toast depending if vehicle details were successfully stored
			this.postMBRDetailsResults = results.result;

			this.popupHelper.showToast('Successfully saved MBR details', 'success');
		} catch (error) {
			this.popupHelper.showToast('Failed to save MBR details', 'danger');
			throw error;
		}
	}

	// gets all the users to be able to change their roles
	async getAllUsers(mbrId: number = 1) {
		try {
			let results = await this.httpClient
				.get<any>(this.url + `/stat/mbr-users?mbrId=${mbrId}`, this.options)
				.toPromise();
			this.getUsersResults = results.result;

			// tweak so values for the users to display easier
			this.getUsersResults.forEach((value, index) => {
				value.name = value.fname + ' ' + value.lname;
				value.roleArray = [];
				for (const item of value.roles) {
					value.roleArray.push(item.id);
				}
			});
		} catch (error) {
			throw error;
		}
	}
}
