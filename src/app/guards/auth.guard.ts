import { GlobalsService } from './../../services/globals.service';
import { AuthService } from '@services/auth.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { take, map } from 'rxjs/operators';
import { AlertController } from '@ionic/angular';
import { PopupHelper } from '@utils/popup-helper';

@Injectable({
	providedIn: 'root',
})
export class AuthGuard implements CanActivate {
	constructor(
		private router: Router,
		private auth: AuthService,
		private alertCtrl: AlertController,
		private popupHelper: PopupHelper,
		private globalsService: GlobalsService
	) {}

	async canActivate(route: ActivatedRouteSnapshot) {
		// TODO remove once done testing
		return true;
		let user = await this.auth.userData.getValue();

		if (!user) {
			this.popupHelper.showAlert('Unauthorized', 'You are not allowed to access that page.');
			this.router.navigateByUrl('/');
			return false;
		} else {
			return true;
		}
	}

	// Check if a component/section/node can be displayed
	canDisplay(index: string | Array<string>): boolean {

		let returnResult = false;
		// check if nothing is sent
		if (!index) {
			return false;
		}

		if (typeof index === 'string') {
			returnResult = this.checkRights(index);
		} else {
			for (const item of index) {
				returnResult = this.checkRights(item);
				if (returnResult) {
					break;
				}
			}
		}
		return returnResult;
	}

	checkRights(index: string) {
		// Find user rights from index and userRights array
		// return true;
		const rights: any = this.globalsService.configData.userRights.some((item) => item.index === index);

		if (rights) {
			// this.logger.debug('canDisplay - authorized for index ', index);
			return true;
		} else {
			// this.logger.debug('canDisplay - no rights found for index ', index);
			return false;
		}
	}
}
