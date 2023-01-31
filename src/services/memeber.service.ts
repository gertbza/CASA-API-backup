import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { imageObj } from '@components/image-display/image-display.component';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import * as XLSX from 'xlsx';

export interface roleType {
	id: number;
	name: string;
	description: string;
}

export interface memberObjects {
	id: number;
	title: string;
	fname: string;
	lname: string;
	councilRegistrationNo: string;
	email: string;
	mobileNo: string;
	roles: number[];
}
export interface userRoles {
	id: 2;
	name: 'CASA Management';
	description: 'Unrestricted access to Vikela functions';
	user_roles: {
		createdAt: '2022-08-19 15:26:31';
		updatedAt: '2022-08-19 15:26:31';
		roleId: 2;
		userId: 12;
	};
}

export interface UsersFullExport {
	id: number;
	title: string;
	fname: string;
	lname: string;
	councilRegistrationNo: string;
	email: string;
	mobileNo: string;
	idPassport: string;
	active: boolean;
}
@Injectable({
	providedIn: 'root',
})
export class MemberService {
	stockList: roleType[];

	constructor(
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private httpClient: HttpClient,
		private globalsService: GlobalsService
	) {}

	async getRoles() {
		let url = this.globalsService.baseUrl + `/auth/get-roles`;
		try {
			// let { roles } = await lastValueFrom(this.httpClient.get<{ roles: roleType[] }>(url));
			let { roles } = await lastValueFrom(this.httpClient.get<any>(url));
			this.logger.log('roles...............', roles);
			return roles;
		} catch (error) {
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Interal Error, failed to get stock list', 'danger');
			throw error;
		}
	}

	async deleteUserRole(userId: number, roleId: number) {
		let url = this.globalsService.baseUrl + `/dyn/user-roles?userId=${userId}&roleId=${roleId}`;
		try {
			let { result } = await lastValueFrom(this.httpClient.delete<any>(url));
			if (result == 1) {
				// this.popupHelper.showToast('Failed delete role', 'danger');
				this.logger.log(`${userId} ${roleId} has been deleted`);
				return true;
			} else {
				this.logger.log(`${userId} ${roleId} has not been deleted`);
				return false;
			}
		} catch (error) {
			this.popupHelper.showToast('Failed delete role', 'danger');
			throw error;
		}
	}

	async addUserRole(userId: number, roleId: number) {
		let url = this.globalsService.baseUrl + `/dyn/insert-user-role?userId=${userId}&roleId=${roleId}`;
		try {
			let { result } = await lastValueFrom(this.httpClient.post<any>(url, {}));
			if (result) {
				// this.popupHelper.showToast('Role Successfully Added ', 'success');
				this.logger.log(`${userId} ${roleId} has been added`);
				return result;
			} else {
				// this.popupHelper.showToast('failed to Add Item', 'danger');
				this.logger.log(`${userId} ${roleId} has not been added`);
				return false;
			}
		} catch (error) {
			this.logger.error('event service - PostItem - error', error);
			this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
			throw error;
		}
	}

	async getAllMembers() {
		let url = this.globalsService.baseUrl + `/dyn/users`;
		try {
			let { users } = await lastValueFrom(this.httpClient.get<{ users: memberObjects[] }>(url));
			this.logger.log('all users', users);
			return users;
		} catch (error) {
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Interal Error, failed to get stock list', 'danger');
			throw error;
		}
	}

	async getUserRolesById(userId: number) {
		let url = this.globalsService.baseUrl + `/dyn/roles?userId=${userId}`;
		try {
			let { results } = await lastValueFrom(this.httpClient.get<any>(url));
			this.logger.log('all users', results.roles);
			return results.roles;
		} catch (error) {
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Interal Error, failed to get stock list', 'danger');
			throw error;
		}
	}

	async getAllUsersFullExport() {
		try {
			let url = this.globalsService.baseUrl + `/dyn/users?fullExport=true`;
			let { users } = await lastValueFrom(this.httpClient.get<{ users: UsersFullExport[] }>(url));
			return users;
		} catch (error) {
			this.popupHelper.showToast('Failed to get users for export.', 'danger');
		}
	}

	async convertUsersToExcel() {
		let list = await this.getAllUsersFullExport();
		let excelFile: any[] = [];
		for (const item of list) {
			excelFile.push({
				Title: item.title,
				'First Name': item.fname,
				'Last Name': item.lname,
				'Council Registration Number': item.councilRegistrationNo,
				Email: item.email,
				'Mobile Number': item.mobileNo,
				'Passport Number': item.idPassport,
				Active: item.active,
			});
		}
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `bulkUpload`);
		XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
		XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });
		XLSX.writeFile(workbook, `bulkUpload.xlsx`);
	}
}
