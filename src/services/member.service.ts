import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import * as XLSX from 'xlsx';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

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

export interface excelImportFailType {
	result: {
		index: number;
		title: string;
		fname: string;
		lname: string;
		councilRegistrationNo: string;
		email: string;
		mobileNo: string;
		idPassport: string;
		eventId: number;
		active?: boolean;
		errors: string[];
	}[];

	message: string;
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
			this.popupHelper.showToast('Internal Error, failed to get roles', 'danger');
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

	async getAllMembers(search: string = '', page: number, rows: number) {
		let url = this.globalsService.baseUrl + `/dyn/user-roles?search=${search} &page=${page}&rows=${rows}`;
		try {
			let { result } = await lastValueFrom(this.httpClient.get<{ result: memberObjects[] }>(url));
			for (let member of result) {
				member.rolesArray = member?.roles?.map((obj) => obj?.id);
			}
			this.logger.log('all users', result);
			return result;
		} catch (error) {
			this.logger.error('event service - getStockList - error', error);
			this.popupHelper.showToast('Internal Error, failed to get members', 'danger');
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
				'First name': item.fname,
				'Last name': item.lname,
				'Council registration number': item.councilRegistrationNo,
				'Email address': item.email,
				'Mobile number': item.mobileNo,
				'Passport number': item.idPassport,
				Active: item.active,
			});
		}
		const sheet = XLSX.utils.json_to_sheet(excelFile);
		const workbook = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(workbook, sheet, `Import`);
		
		if(Capacitor.isNativePlatform()){
			const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
			const data = new Blob([buffer], {type: 'application/octet-stream'});
			try {
				await Filesystem.writeFile({
					path: 'bulkUpload.xlsx',
					data: await this.convertBlobToBase64(data) as string,
					directory: Directory.Documents,
					recursive: true
				});
				this.popupHelper.showFileToast('File saved to documents', 'success', 'bulkUpload.xlsx');
			} catch (e) {
				this.popupHelper.showToast('Error saving file', 'danger');
				console.error('Unable to write file ', e);
			}
		}
		else{
			XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
			XLSX.write(workbook, { bookType: 'xlsx', type: 'binary' });
			XLSX.writeFile(workbook, `bulkUpload.xlsx`);
		}
	}

	convertBlobToBase64 = (blob: Blob) => new Promise((resolve, reject) => {
		const reader = new FileReader;
		reader.onerror = reject;
		reader.onload = () => {
			resolve(reader.result);
		};
		reader.readAsDataURL(blob);
	});

	async processBulkUpload(data: { fileName: string; eventId?: number }) {
		try {
			let url = this.globalsService.baseUrl + `/dyn/process-bulk-upload`;
			let result = await lastValueFrom(this.httpClient.post<excelImportFailType>(url, data));

			this.popupHelper.showToast(result?.message, 'success', 0);
			return result;
		} catch (error) {
			this.logger.error('event service - processEventInvitation - error', error);
			if (error?.error?.message) {
				this.popupHelper.showToast(error?.error?.message, 'danger', 0);
			} else {
				this.popupHelper.showToast('Processing invite list failed', 'danger', 0);
			}
			return error?.error;
			// throw error;
		}
	}
}
