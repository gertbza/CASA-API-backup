import { StorageService } from 'app/core/services/storage.service';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from './../../services/globals.service';
import { AuthService } from '@services/auth.service';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { PopupHelper } from '@utils/popup-helper';

@Injectable({
	providedIn: 'root',
})
export class AuthGuard implements CanActivate {
	constructor(
		private router: Router,
		private authService: AuthService,
		private popupHelper: PopupHelper,
		private globalsService: GlobalsService,
		private logger: LoggerService,
		private storageService: StorageService
	) {}

	async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean | UrlTree> {
		return new Promise(async (resolve, reject) => {
			// resolve(true);; //uncomment for debugging testing
			try {
				// if user isn't authenticated then go to login page
				if (!this.globalsService.configData.authenticated && this.globalsService.configData.appInitialized) {
					this.popupHelper.showToast('You are not logged in', 'warning');
					this.authService.logout();
				}

				let matchedMenuObj = this.globalsService.allMenuItems.find(
					(obj) => obj.url === state.url.split('?')[0]
				);
				if (matchedMenuObj) {
					// if it is a safePage then allow navigation
					if (matchedMenuObj.permissionsIndex === 'allowed') {
						this.logger.debug('canActivate - safe page -', state.url);
						resolve(true);
					}

					// get permissions if they aren't available
					if (this.globalsService.userPermissions.value?.length < 1) {
						this.globalsService.userPermissions.next(await this.storageService.get('userPermissions'));
						// if there are still no permissions then return to login
						if (this.globalsService.userPermissions.value?.length < 1) {
							resolve(this.router.createUrlTree(['login']));
							return;
						}
					}

					// if the page is allowed then allow navigation
					if (this.canDisplay(matchedMenuObj.permissionsIndex)) {
						this.logger.debug('canActivate - menu item allowed - ', state.url);
						resolve(true);
					} else {
						// if the page is loaded on an non allowed then go to home page
						if (this.router.url === '/') {
							this.popupHelper.showToast(
								"Restricted - Please don't manually enter the URL in the navigation bar",
								'warning'
							);
							resolve(this.router.createUrlTree([this.authService.returnHomeURL()]));
						}
						// if directed to an unauthorized page the throw warning stay on the current page
						else {
							this.popupHelper.showToast(
								'Restricted - Please check with admin if you should have access.',
								'warning'
							);
							this.logger.debug('canActivate - not allowed -', state.url);
							resolve(false);
						}
					}
				}
				// if URL doesn't match in global menu object
				else {
					this.popupHelper.showToast("Entered URL doesn't exist", 'warning');
					this.logger.debug('canActivate - url does not exist -', state.url);
					resolve(this.router.createUrlTree([this.authService.returnHomeURL()]));
				}
			} catch (error) {
				this.logger.error('auth.guard - failed to authorize the navigation to the page');
				reject(error);
			}
		});
	}

	// Check if a component/section/node can be displayed
	canDisplay(index: string | Array<string>): boolean {
		let returnResult = false;
		// check if nothing is sent
		if (!index) {
			return false;
		}

		// check for generic allowed term
		if (index === 'allowed') {
			return true;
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
		const rights: any = this.globalsService.userPermissions.value?.some((item) => item.index === index);

		if (rights) {
			// this.logger.debug('canDisplay - authorized for index ', index);
			return true;
		} else {
			// this.logger.debug('canDisplay - no rights found for index ', index);
			return false;
		}
	}
}
