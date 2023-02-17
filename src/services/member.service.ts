import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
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
	roles: { id: number; name?: string }[];
	rolesArray?: number[];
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
		let url = this.globalsService.baseUrl + `/dyn/roles`;
		try {
			let { result } = await lastValueFrom(this.httpClient.get<{ result: roleType[] }>(url));
			return result;
		} catch (error) {
			this.logger.error('member service - getStockList - error', error);
			this.popupHelper.showToast('Internal Error, failed to get stock list', 'danger');
			throw error;
		}
	}

	async deleteUserRole(userId: number, roleId: number) {
		let url = this.globalsService.baseUrl + `/dyn/user-roles?userId=${userId}&roleId=${roleId}`;
		try {
			let { result } = await lastValueFrom(this.httpClient.delete<any>(url));
			return result;
		} catch (error) {
			this.logger.error('member service - deleteUserRole - error', error);

			this.popupHelper.showToast('Failed to delete role.', 'danger');
			throw error;
		}
	}

	async addUserRole(userId: number, roleId: number) {
		let url = this.globalsService.baseUrl + `/dyn/insert-user-role?userId=${userId}&roleId=${roleId}`;
		try {
			let { result } = await lastValueFrom(this.httpClient.post<any>(url, {}));
			return result;
		} catch (error) {
			this.logger.error('member service - addUserRole - error', error);
			this.popupHelper.showToast('Failed to add role.', 'danger');
			throw error;
		}
	}

	async getAllMembers(search: string = '') {
		let url = this.globalsService.baseUrl + `/dyn/user-roles?search=${search}`;
		try {
			let { result } = await lastValueFrom(this.httpClient.get<{ result: memberObjects[] }>(url));
			for (let member of result) {
				member.rolesArray = member?.roles?.map((obj) => obj?.id);
			}
			this.logger.log('all users', result);
			return result;
		} catch (error) {
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Internal Error, failed to get stock list', 'danger');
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
			this.popupHelper.showToast('Internal Error, failed to get stock list', 'danger');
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

	async processBulkUpload(data: { fileName: string; eventId?: number }) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/process-events-invitation`;
			let result = await lastValueFrom(this.httpClient.post<any>(url, data));

			this.popupHelper.showToast(result?.message, 'success');
			return result;
		} catch (error) {
			this.logger.error('event service - processEventInvitation - error', error);
			this.popupHelper.showToast('Processing invite list failed', 'danger');
			throw error;
		}
	}
}
