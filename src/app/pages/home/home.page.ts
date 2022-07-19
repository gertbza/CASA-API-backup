import { ScannerHelper } from './../../utils/scanner-helper';
import { LoggerService } from '@services/logger.service';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'app-home',
	templateUrl: './home.page.html',
	styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
	constructor(private logger: LoggerService, private scannerHelper: ScannerHelper, private router: Router) {}

	ngOnInit() {}
	payment() {
		this.router.navigate(['payment']);
	}
}
