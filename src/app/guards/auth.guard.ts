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
		private popupHelper: PopupHelper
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
		return true;
	}

	// canActivate(route: ActivatedRouteSnapshot): Observable<boolean> {
	//   return this.auth.user.pipe(
	//     take(1),
	//     map(user => {
	//       if (!user) {
	//         this.alertCtrl.create({
	//           header: 'Unauthorized',
	//           message: 'You are not allowed to access that page.',
	//           buttons: ['OK']
	//         }).then(alert => alert.present());

	//         this.router.navigateByUrl('/');
	//         return false;
	//       } else {
	//         return true;
	//       }
	//     })
	//   )
	// }
}
