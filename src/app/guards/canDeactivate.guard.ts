import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanDeactivate, RouterStateSnapshot, UrlTree } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { Observable } from 'rxjs';

type CanDeactivateType = Promise<boolean | UrlTree> | boolean | UrlTree;
export interface CanComponentDeactivate {
	canDeactivate: () => CanDeactivateType;
}

@Injectable({
	providedIn: 'root',
})
export class CanDeactivateGuard implements CanDeactivate<CanComponentDeactivate> {
	constructor(private logger: LoggerService) {}

	canDeactivate(
		component: CanComponentDeactivate,
		currentRoute: ActivatedRouteSnapshot,
		currentState: RouterStateSnapshot,
		nextState?: RouterStateSnapshot
	): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
		return new Promise(async (resolve, reject) => {
			try {
				return component?.canDeactivate ? resolve(component.canDeactivate()) : resolve(true);
			} catch (error) {
				this.logger.error('canDeactivate.guard - failed to authorize the navigation this page', error);
				reject(error);
			}
		});
	}
}
