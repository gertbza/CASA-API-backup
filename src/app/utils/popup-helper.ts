import { Injectable } from '@angular/core';
import { AlertController, IonicSafeString, LoadingController, ToastController } from '@ionic/angular';
import { PopoverController } from '@ionic/angular';
import { PopoverComponent } from '@components/popover/popover.component';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileOpener } from '@capacitor-community/file-opener';

@Injectable({
	providedIn: 'root',
})
export class PopupHelper {
	constructor(
		private loadingCtrl: LoadingController,
		private alertCtrl: AlertController,
		private toastCtrl: ToastController,
		private popoverController: PopoverController
	) {}

	loader: any;

	async showLoading(message: string) {
		this.loader = await this.loadingCtrl.create({
			message: new IonicSafeString(message),
			translucent: false,
		});
		return await this.loader.present();
	}

	async dismissLoading() {
		if (this.loader) {
			return await this.loader.dismiss();
		}
	}

	showAlert(title: string, message: string): Promise<boolean> {
		return new Promise<boolean>(async (resolve) => {
			const alert = await this.alertCtrl.create({
				header: title,
				message: new IonicSafeString(message),
				buttons: ['OK'],
				translucent: false,
				backdropDismiss: false,
			});

			alert.onDidDismiss().then(() => {
				resolve(true);
			});
			await alert.present();
		});
	}

	showError(message: string): Promise<boolean> {
		return new Promise<boolean>(async (resolve) => {
			const alert = await this.alertCtrl.create({
				header: 'Error',
				message: new IonicSafeString(message),
				buttons: ['OK'],
				translucent: false,
			});

			alert.onDidDismiss().then(() => {
				resolve(true);
			});
			await alert.present();
		});
	}

	async showToast(message: string, colourString: string, duration: number = 4500) {
		const toast = await this.toastCtrl.create({
			message: new IonicSafeString(message),
			duration: duration,
			color: colourString,
			buttons: [
				{
					text: 'Ok',
					role: 'cancel',
				},
			],
			translucent: false,
			position: 'bottom',
			cssClass: 'toastFromBottom',
		});
		await toast.present();
	}

	async showFileToast(message: string, colourString: string, filePath: string) {
		const toast = await this.toastCtrl.create({
			message: new IonicSafeString(message),
			duration: 4500,
			color: colourString,
			buttons: [
				{
					text: 'Ok',
					role: 'cancel',
				},
				{
					text: 'Open',
					handler: () => {
						Filesystem.getUri({
							directory: Directory.Documents,
							path: filePath
						})
						.then((res) => {
							FileOpener.open({
								filePath: res.uri,
								openWithDefault: true
							}).catch((err) => {
								console.log("Error opening file " + err)
								this.showToast("Error opening file, check documents", "danger")
							})
						})
					}
				}
			],
			translucent: false,
			position: 'bottom',
			cssClass: 'toastFromBottom',
		});
		await toast.present();
	}

	async showPopup(message: string, success: boolean) {
		const popover = await this.popoverController.create({
			component: PopoverComponent,
			componentProps: {
				message: new IonicSafeString(message),
				buttons: { confirm: true, cancel: true },
				title: 'Public profile',
			},
			translucent: true,
		});
		return await popover.present();
	}

	async showAlertWithCallback(title: string, message: string, callback: () => void) {
		const alert = await this.alertCtrl.create({
			header: title,
			message: new IonicSafeString(message),
			buttons: [
				{
					text: 'OK',
					handler: () => {
						callback();
					},
				},
			],
		});
		await alert.present();
	}

	async showConfirm(
		title: string,
		message: string,
		buttonConfirm: string,
		callbackConfirm: () => void,
		buttonCancel: string,
		callbackCancel: () => void
	) {
		let alert = await this.alertCtrl.create({
			header: title,
			message: message,
			backdropDismiss: false,
			buttons: [
				{
					text: buttonCancel,
					role: 'cancel',
					handler: () => {
						if (callbackCancel) callbackCancel();
					},
				},
				{
					text: buttonConfirm,
					handler: () => {
						if (callbackConfirm) callbackConfirm();
					},
				},
			],
		});
		await alert.present();
	}

	async showConfirmReturnTrueFalse(
		title: string,
		message: string,
		buttonConfirm: string,
		buttonCancel: string
	): Promise<boolean> {
		return new Promise<boolean>(async (resolve) => {
			const alert = await this.alertCtrl.create({
				header: title,
				message: new IonicSafeString(message),
				buttons: [
					{
						text: buttonCancel,
						role: 'cancel',
					},
					{
						text: buttonConfirm,
						role: 'accept',
					},
				],
			});

			alert.onDidDismiss().then((data) => {
				if (data.role === 'accept') {
					resolve(true);
				} else if (data.role === 'cancel') {
					resolve(false);
				}
			});
			await alert.present();
		});
	}
}
