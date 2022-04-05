import { ScannerHelper } from './../../utils/scanner-helper';
import { NGXLogger } from 'ngx-logger';
import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { CodeScannerComponent } from '@components/code-scanner/code-scanner.component';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';

@Component({
	selector: 'app-home',
	templateUrl: './home.page.html',
	styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
	constructor(private logger: NGXLogger, private scannerHelper: ScannerHelper) {}

	ngOnInit() {}
}
