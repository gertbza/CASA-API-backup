import QRCode from 'qrcode';
import { PopoverController } from '@ionic/angular';
import { Component, Input, OnInit } from '@angular/core';
import { saveAs as fileDownloader } from 'file-saver';
import { lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { jsPDF } from 'jspdf';
import { FileService } from '@services/file.service';
import { basicInfoFormType } from '../basic-info/basic-info.component';
import { formatDate } from '@angular/common';
import { EventService } from '@services/event.service';
import { LoggerService } from '@services/logger.service';

type selectorType = 'SIGN IN' | 'SIGN OUT';

export interface qrCodeObjType {
	eventId: number;
	meetingIdSignIn?: string;
	meetingIdSignOut?: string;
}

@Component({
	selector: 'app-qr-downloader',
	templateUrl: './qr-downloader.component.html',
	styleUrls: ['./qr-downloader.component.scss'],
})
export class QrDownloaderComponent implements OnInit {

	@Input() eventId: number;

	basicInfoForm: basicInfoFormType = null;
	filetype = 'eventCpd';
	eventLogo: string = '';

	meetingId: string = '';

	constructor(
		private httpClient: HttpClient,
		private popoverController: PopoverController,
		private fileService: FileService,
		private eventService: EventService,
		public logger: LoggerService
	) {}

	async ngOnInit() {}

	async getLogo() {
		// get file List
		let fileList = await this.fileService.getFileList(this.filetype, this.eventId);
		// get logo
		let matchedImageNames = fileList.filter((item) => item.includes('logo') === true);
		if (matchedImageNames.length !== 0) {
			this.eventLogo = await this.fileService.getFile(true, matchedImageNames[0], this.filetype, this.eventId);
		}
		//if no logo, use default CASA logo
		else {
			this.eventLogo = 'assets/icons/icon-192x192.png';
		}
	}

	async getImageDetails(src) {
		let image = new Image();
		image.src = src;
		await image.decode();

		return image.width / image.height;
	}

	async downloadPreview(selector: selectorType) {
		//DOCUMENT STRUCTURE
		const doc = new jsPDF({
			orientation: 'p', //portrait
			unit: 'mm', //units for grid on pdf
			format: 'a4', //measurements/limits for entire grid
			putOnlyUsedFonts: true,
		}); //page is measured in mm: 210*297

		let yPosition = 4;

		//get logo
		await this.getLogo();
		// get image aspect ration
		let aspectRatio = await this.getImageDetails(this.eventLogo);

		// add image
		doc.addImage(this.eventLogo, 'PNG', 163, 10, 40, 40 / aspectRatio); //163mm from left, 10mm from top, 40mm max width

		doc.setFontSize(14);

		// event name
		yPosition = yPosition + 10;
		doc.setFont('Helvetica', 'bold');
		let text = 'Event name:  ';
		doc.text(text, 10, yPosition);
		doc.setFont('Helvetica', 'normal');
		doc.text(this.basicInfoForm.eventName, 12 + doc.getTextWidth(text), yPosition, {
			maxWidth: 140 - doc.getTextWidth(text),
		});

		// start date
		yPosition = yPosition + 7;
		doc.setFont('Helvetica', 'bold');
		text = 'Date:  ';
		doc.text(text, 10, yPosition);
		doc.setFont('Helvetica', 'normal');
		doc.text(
			formatDate(this.basicInfoForm.startDate, 'd MMMM y', 'en-SA', '+0200'),
			28 + doc.getTextWidth(text),
			yPosition,
			{ maxWidth: 140 - doc.getTextWidth(text) }
		);

		// start time
		yPosition = yPosition + 7;
		doc.setFont('Helvetica', 'bold');
		text = 'Time:  ';
		doc.text(text, 10, yPosition);
		doc.setFont('Helvetica', 'normal');
		doc.text(
			formatDate(this.basicInfoForm.startDate, 'HH:mm', 'en-SA', '+0200'),
			28 + doc.getTextWidth(text),
			yPosition,
			{ maxWidth: 140 - doc.getTextWidth(text) }
		);

		// venue
		yPosition = yPosition + 7;
		doc.setFont('Helvetica', 'bold');
		text = 'Venue:  ';
		doc.text(text, 10, yPosition);
		doc.setFont('Helvetica', 'normal');
		doc.text(this.basicInfoForm.venueAddress, 25 + doc.getTextWidth(text), yPosition, {
			maxWidth: 140 - doc.getTextWidth(text),
		});

		yPosition = yPosition + 30;

		doc.setFontSize(20);
		doc.setFont('Helvetica', 'bold');
		doc.text('SCAN THIS CODE TO ' + selector, doc.internal.pageSize.getWidth() / 2, yPosition, { align: 'center' });

		yPosition = yPosition + 5;

		// create object to go in QR code
		let object: qrCodeObjType = {
			eventId: this.basicInfoForm.id,
		};

		if (selector === 'SIGN IN') {
			object.meetingIdSignIn = this.eventService.eventDetails.value.meetingIdSignIn;
		} else {
			object.meetingIdSignOut = this.eventService.eventDetails.value.meetingIdSignOut;
		}

		let qrCode = await QRCode.toDataURL(JSON.stringify(object), { errorCorrectionLevel: 'Q' });
		// add QR code
		doc.addImage(qrCode, 'PNG', 10, yPosition, 190, 190);

		yPosition = yPosition + 190;
		doc.text('ALTERNATIVELY ENTER THIS CODE: ', doc.internal.pageSize.getWidth() / 2, yPosition, {
			align: 'center',
		});

		//display meeting Id (sign in/ sign out) under QR code (retrieve from api)
		yPosition = yPosition + 10;
		doc.setFontSize(20);
		doc.setFont('Helvetica', 'bold');

		doc.text(
			`${
				selector === 'SIGN IN'
					? this.eventService.eventDetails.value.meetingIdSignIn
					: this.eventService.eventDetails.value.meetingIdSignOut
			}`,
			doc.internal.pageSize.getWidth() / 2,
			yPosition,
			{ align: 'center' }
		);

		doc.save(`Event ${selector}.pdf`);
	}

	closePopover() {
		this.popoverController.dismiss();
	}
}
