import { LoggerService } from '@services/logger.service';
import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import { EventService } from './event.service';
import { FileService } from './file.service';
import { ProfileService } from './profile.service';

@Injectable({
	providedIn: 'root',
})
export class CertificateService {
	filetype = 'eventCpd';
	eventLogo: string;
	signature: string;

	constructor(
		public profileService: ProfileService,
		public eventService: EventService,
		public fileService: FileService,
		private logger: LoggerService
	) {}

	async generateCertificate(eventId: number) {
		// get file List
		let fileList = await this.fileService.getFileList(this.filetype, eventId);
		// get logo
		let matchedImageNames = fileList.filter((item) => item.includes('logo') === true);
		if (matchedImageNames.length !== 0) {
			this.eventLogo = await this.fileService.getFile(true, matchedImageNames[0], this.filetype, eventId);
		}
		// get signature
		matchedImageNames = fileList.filter((item) => item.includes('signature') === true);
		if (matchedImageNames.length !== 0) {
			this.signature = await this.fileService.getFile(true, matchedImageNames[0], this.filetype, eventId);
		}
		//Download a pdf preview of the info

		//* We use jsPDF; more info can be found here: http://raw.githack.com/MrRio/jsPDF/master/docs/index.html and a live demo here: http://raw.githack.com/MrRio/jsPDF/master/index.html

		let myUser = await this.profileService.getMyProfileInfo().then();
		let eventDetails = await this.eventService.getEventDetails(eventId).then();
		// let eventDetails = this.eventService.eventDetails.value
		this.logger.log('my User', myUser);
		this.logger.log('event details to download', eventDetails);

		// let today = new Date().toLocaleString('en-uk', { day: '2-digit', month: 'long', year: 'numeric' });
		//DOCUMENT STRUCTURE
		const doc = new jsPDF({
			orientation: 'p', //portrait
			unit: 'mm', //units for grid on pdf
			format: 'a4', //measurements/limits for entire grid
			putOnlyUsedFonts: true,
		}); //page is measured in mm: 210*297

		doc.setProperties({ title: 'CPD Certificate' });

		doc.setLineWidth(0.25);
		doc.rect(10, 5, 190, 267);
		//SET LOGO INTO DOCUMENT
		let logoAspectRatio = await this.getImageDetails(this.eventLogo);
		this.logger.log('logo aspect ratio', logoAspectRatio, ' size: ', 40*logoAspectRatio,);
		doc.addImage(this.eventLogo, 'PNG', 105 - (40 * logoAspectRatio)/ 2, 25, 40 * logoAspectRatio, 40, 'center'); //7mm from left, 5mm from top, 40mmX40mm dimensions

		doc.setFontSize(7);
		doc.setFont('Helvetica', 'normal');
		doc.text('This is to certify that', 105, 75, { align: 'center' });

		doc.setFontSize(17);
		doc.setFont('Helvetica', 'bold');
		doc.text(`${myUser.title} ${myUser.fname} ${myUser.lname} - ${myUser.councilRegistrationNo}`, 105, 85, {
			align: 'center',
		});

		doc.setDrawColor(226, 226, 226);
		doc.line(65, 90, 150, 90);

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text(
			'Has participated in the following CPD activity provided by the \n Chiropractic Association of South Africa:',
			105,
			95,
			{ align: 'center' }
		);

		doc.setFontSize(14);
		doc.setFont('Helvetica', 'bold');
		doc.text(eventDetails.eventName, 105, 115, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('Held via formally organised special purpose lecture', 105, 135, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text(`On ${eventDetails?.endDate?.slice(0,10)}`, 105, 145, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('CPA/CEU Reference number', 105, 155, { align: 'center' });

		doc.setFont('Helvetica', 'bold');
		doc.text(eventDetails?.cpdRefNo, 105, 160, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('CPD Points Awarded', 105, 175, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text(`${eventDetails?.cpdPoints} Clinical`, 105, 180, { align: 'center' });

		// get image aspect ration
		let aspectRatio = await this.getImageDetails(this.signature);
		// signature
		doc.setFontSize(8);
		doc.addImage(this.signature, 'PNG', 105 - (40 * aspectRatio) / 2, 185, 40 * aspectRatio, 40);

		doc.setDrawColor(226, 226, 226);
		doc.line(65, 225, 150, 225);

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'bold');
		doc.text('Dr Bridget Bromfield \n Secretary General - CASA', 105, 235, { align: 'center' });

		doc.setFontSize(8);
		doc.setFont('Helvetica', 'normal');
		doc.text('Please Keep this Certificate on Record for Audit Purposes', 105, 245, { align: 'center' });

		//!For deployment/push/development (Downloads the pdf, work for iPhones)
		//doc.save('Quote from Conveyancing Calculator.pdf');

		// //!For local testing only (only display pdf in browser, does not work for iPhones)

		doc.save('Certificate.pdf');
	}

	async getImageDetails(src) {
		let image = new Image();
		image.src = src;
		await image.decode();

		return image.width / image.height;
	}
}
