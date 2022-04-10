import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
	selector: 'app-qr-downloader',
	templateUrl: './qr-downloader.component.html',
	styleUrls: ['./qr-downloader.component.scss'],
})
export class QrDownloaderComponent implements OnInit {
	constructor(private httpClient: HttpClient, private popoverController: PopoverController) {}

	ngOnInit() {}

	async downloadFile(fileName: string) {
		// let tempFile = await this.fileService.getFile(
		// 	false,
		// 	fileName,
		// 	'accidentByMbr',
		// 	this.quoteForm.value.accidentReportId,
		// 	'quote',
		// 	this.variables.accidentCreatorUserId
		// );
		let tempFile = new File(
			[await lastValueFrom(this.httpClient.get('assets/icons/icon-512x512.png', { responseType: 'blob' }))],
			'logo.png'
		);
		console.log(tempFile);

		// this will start a download of the file
		fileDownloader(tempFile, fileName);
	}

	closePopover() {
		this.popoverController.dismiss();
	}
}
