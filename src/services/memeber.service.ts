import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { imageObj } from '@components/image-display/image-display.component';
import { PopupHelper } from '@utils/popup-helper';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { GlobalsService } from './globals.service';
import { FileService } from './file.service';

export interface roleType {
	id: number;
	name: string;
    description: string;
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
		private globalsService: GlobalsService,
	) {}

	//Post request: save new item
	// async postItem(product) {
	// 	let url = this.globalsService.baseUrl + `/dyn/product`;

	// 	try {
	// 		let { result } = await lastValueFrom(this.httpClient.post<{ result: productType }>(url, product));
	// 		if (result) {
	// 			this.popupHelper.showToast('Item Successfully Added ', 'success');
	// 			return result;
	// 		} else {
	// 			this.popupHelper.showToast('failed to Add Item', 'danger');
	// 			return false;
	// 		}
	// 	} catch (error) {
	// 		this.logger.error('event service - PostItem - error', error);
	// 		this.popupHelper.showToast('Interal Error, failed to Save Information', 'danger');
	// 		throw error;
	// 	}
	// }

	//get stock list (products stored in DB)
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

	async deleteUserRole(userId: number, roleId: number){
		let url = this.globalsService.baseUrl + `/dyn/insert-user-role?userId=${userId}&roleId=${roleId}`;
		try {
			let {result} = await lastValueFrom(this.httpClient.delete<any>(url));
			if (result == 1) {
				// this.popupHelper.showToast('Failed delete role', 'danger');
				this.logger.log(`${userId} ${roleId} has been deleted`);
				return true;
			}
			else{
				this.logger.log(`${userId} ${roleId} has not been deleted`);
				return false;
			}
		} catch (error) {
			this.popupHelper.showToast('Failed delete role', 'danger');
			throw error;
		}
	}

	async addUserRole(userId: number, roleId: number){
		let url = this.globalsService.baseUrl + `/dyn/user-roles?userId=${userId}&roleId=${roleId}`;

		try {
			let { result } = await lastValueFrom(this.httpClient.post<any>(url,{}));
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

}
