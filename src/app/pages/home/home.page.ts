import { ScannerHelper } from './../../utils/scanner-helper';
import { LoggerService } from '@services/logger.service';
import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { CodeScannerComponent } from '@components/code-scanner/code-scanner.component';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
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
