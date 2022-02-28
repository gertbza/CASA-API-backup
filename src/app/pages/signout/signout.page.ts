import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { GlobalsService } from '@services/globals.service';
import { AuthService } from '@services/auth.service';
import { StorageService } from 'app/core/services/storage.service';

@Component({
	selector: 'app-signout',
	templateUrl: './signout.page.html',
	styleUrls: ['./signout.page.scss'],
})
export class SignoutPage implements OnInit {
	globals: GlobalsService;

	constructor(
		private router: Router,
		private menu: MenuController,
		private globService: GlobalsService,
		private auth: AuthService,
		private storageService: StorageService
	) {
		this.globals = this.globService;
	}

	ngOnInit() {}

	onLogout() {
		this.auth.logout();
	}
}
