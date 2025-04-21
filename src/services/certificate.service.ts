import { LoggerService } from '@services/logger.service';
import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import { EventService, eventInfoViewOnly, EventCpdDetails } from './event.service';
import { FileService } from './file.service';
import { ProfileService, UserProfile } from './profile.service';
import { PopupHelper } from '@utils/popup-helper';
import { isSameDay } from 'date-fns';
import { formatDate } from '@angular/common';

@Injectable({
	providedIn: 'root',
})
export class CertificateService {
	filetype = 'eventCpd';

	constructor(
		public profileService: ProfileService,
		public eventService: EventService,
		public fileService: FileService,
		private logger: LoggerService,
		private popupHelper: PopupHelper
	) {}

	async generateCertificate(eventId: number) {
		try {
			// Get file list
			let fileList: any;
			let fileListFN = async () => {
				fileList = await this.fileService.getFileList(this.filetype, eventId);
			};

			let myUser: UserProfile;
			let userDetailsFN = async () => {
				myUser = await this.profileService.getMyProfileInfo();
			};

			let eventDetails: EventCpdDetails;
			let getEventDetailsFN = async () => {
				eventDetails = await this.eventService.getEventCpdDetails(eventId);
			};

			await Promise.all([fileListFN(), userDetailsFN(), getEventDetailsFN()]);

			// Get logo and signature
			let [eventLogo, signature] = await Promise.all([
				(async () => {
					let matchedImageNames = fileList.filter((item) => item.includes('logo') === true);
					if (matchedImageNames.length !== 0) {
						return await this.fileService.getFile(true, matchedImageNames[0], this.filetype, eventId);
					}
				})(),
				(async () => {
					let matchedImageNames = fileList.filter((item) => item.includes('signature') === true);
					if (matchedImageNames.length !== 0) {
						return await this.fileService.getFile(true, matchedImageNames[0], this.filetype, eventId);
					}
				})(),
			]);

			this.logger.log('my User', myUser);
			this.logger.log('event details to download', eventDetails);

			//DOCUMENT STRUCTURE
			const doc = new jsPDF({
				orientation: 'p', //portrait
				unit: 'mm', //units for grid on pdf
				format: 'a4', //measurements/limits for entire grid
				putOnlyUsedFonts: true,
			}); //page is measured in mm: 210*297

			let defaultFont = { size: 12, font: 'Helvetica', style: 'normal' };
			let largeFont = { size: 18, font: 'Helvetica', style: 'bold' };

			doc.setProperties({ title: 'CPD Certificate' });

			// Create Certificate Border
			doc.setLineWidth(3);
			doc.setDrawColor(20, 70, 123); // Set the color to CASA blue
			doc.setFillColor(20, 70, 123); // Set the color to CASA blue
			doc.rect(95, 0, 20, 10, 'FD');
			doc.setLineWidth(3);
			doc.rect(10, 10, 190, 277);
			//SET LOGO INTO DOCUMENT
			let logoAspectRatio = await this.getImageDetails(eventLogo);
			this.logger.log('logo aspect ratio', logoAspectRatio, ' size: ', 40 * logoAspectRatio);
			doc.addImage(eventLogo, 'PNG', 105 - (40 * logoAspectRatio) / 2, 25, 40 * logoAspectRatio, 40, 'center'); //7mm from left, 5mm from top, 40mmX40mm dimensions

			let yPosition = 80; // Set the initial line position to 80

			// Certify
			doc.setFontSize(defaultFont.size);
			doc.setFont(defaultFont.font, defaultFont.style);
			doc.text('This is to certify that', 105, yPosition, { align: 'center' });

			// Name
			doc.setFontSize(largeFont.size);
			doc.setFont(largeFont.font, largeFont.style);

			let text = `${myUser.title ? myUser.title : ''} ${myUser.fname} ${myUser.lname} - ${
				myUser.councilRegistrationNo ? myUser.councilRegistrationNo : ''
			}`;

			yPosition += 10;

			doc.text(text, 105, yPosition, {
				maxWidth: 180,
				align: 'center',
			});

			// event details
			// get text height
			let height = doc.getTextDimensions(text, {
				maxWidth: 180,
				fontSize: largeFont.size,
			}).h;

			yPosition += height + 2;

			doc.setFontSize(defaultFont.size);
			doc.setFont(defaultFont.font, defaultFont.style);
			doc.text('Has participated in the following CPD activity:', 105, yPosition, { align: 'center' });

			// event name
			yPosition += 15;
			doc.setFontSize(largeFont.size);
			doc.setFont(largeFont.font, largeFont.style);
			doc.text(eventDetails.eventName, 105, yPosition, { align: 'center', maxWidth: 180 });

			// event dates
			yPosition +=
				doc.getTextDimensions(eventDetails.eventName, { maxWidth: 180, fontSize: largeFont.size }).h + 2;
			doc.setFontSize(defaultFont.size);
			doc.setFont(defaultFont.font, defaultFont.style);
			doc.text(this.getDateString(eventDetails), 105, yPosition, { align: 'center' });

			// Set the initial line position to 155
			yPosition += 15;

			// Set the font size and style for the CPD/CEU reference number label
			doc.setFontSize(defaultFont.size);
			doc.setFont(defaultFont.font, defaultFont.style);

			// Add the CPD/CEU reference number label to the PDF
			doc.text('CPD/CEU Reference number:', 105, yPosition, { align: 'center' });

			// If there is a CPD reference number for the Clinical section and the number of points is greater than or equal to 0, add it to the PDF
			if (eventDetails?.cpdRefNoClinical && Number(eventDetails?.totalPointsClinical) >= 0) {
				yPosition += 5;
				doc.setFont('Helvetica', 'bold');
				doc.text(eventDetails?.cpdRefNoClinical, 105, yPosition, { align: 'center' });
			}

			// If there is a CPD reference number for the Ethical section and the number of points is greater than or equal to 0, add it to the PDF
			if (eventDetails?.cpdRefNoEthical && Number(eventDetails?.totalPointsEthical) >= 0) {
				yPosition += 5;
				doc.setFont('Helvetica', 'bold');
				doc.text(eventDetails?.cpdRefNoEthical, 105, yPosition, { align: 'center' });
			}

			// Move the line position down by 10 and set the font size and style for the CPD points awarded label
			yPosition += 10;
			doc.setFontSize(defaultFont.size);
			doc.setFont(defaultFont.font, defaultFont.style);

			// Add the CPD points awarded label to the PDF
			doc.text('CPD Points Awarded', 105, yPosition, { align: 'center' });

			// If there are CPD points awarded for the Clinical section, add them to the PDF
			if (eventDetails?.cpdRefNoClinical && Number(eventDetails?.totalPointsClinical) >= 0) {
				yPosition += 5;
				doc.setFontSize(defaultFont.size);
				doc.setFont(defaultFont.font, defaultFont.style);
				doc.text(`${eventDetails?.totalPointsClinical} Clinical`, 105, yPosition, { align: 'center' });
			}

			// If there are CPD points awarded for the Ethical section, add them to the PDF
			if (eventDetails?.cpdRefNoEthical && Number(eventDetails?.totalPointsEthical) >= 0) {
				yPosition += 5;
				doc.setFontSize(defaultFont.size);
				doc.setFont(defaultFont.font, defaultFont.style);
				doc.text(`${eventDetails?.totalPointsEthical} Ethical`, 105, yPosition, { align: 'center' });
			}

			// get image aspect ration
			let aspectRatio = await this.getImageDetails(signature);
			// set max width to 80 or max height to 40
			let heightSig = 35;
			let widthSig = heightSig * aspectRatio;
			if (aspectRatio > 2) {
				widthSig = 70;
				heightSig = widthSig / aspectRatio;
			}

			// signature
			yPosition += 15;

			doc.addImage(signature, 'PNG', 105 - widthSig / 2, yPosition, widthSig, heightSig);

			yPosition += heightSig + 2;

			doc.setDrawColor(226, 226, 226);
			doc.setLineWidth(1); // Set the line width to 2 units
			doc.line(65, yPosition, 150, yPosition);

			// signature name
			yPosition += 10;
			doc.setFontSize(largeFont.size);
			doc.setFont(largeFont.font, largeFont.style);
			doc.text(
				eventDetails?.user?.title + ' ' + eventDetails?.user?.fname + ' ' + eventDetails?.user?.lname,
				105,
				yPosition,
				{ align: 'center' }
			);

			doc.setFontSize(defaultFont.size);
			doc.setFont(defaultFont.font, defaultFont.style);
			doc.text('Please Keep this Certificate on Record for AHPCSA Audit Purposes', 105, 267, {
				align: 'center',
			});

			let blob = doc.output('blob');

			this.fileService.downloadFile(blob, 'Certificate.pdf');
		} catch (error) {
			this.logger.error('certificate.generateCertificate - failed to generate the certificate.');
			this.popupHelper.showToast('Failed to generate certificate.', 'warning');
			throw error;
		}
	}

	async getImageDetails(src) {
		let image = new Image();
		image.src = src;
		await image.decode();

		return image.width / image.height;
	}

	getDateString(event: EventCpdDetails) {
		let startDate = new Date(event.startDate);
		let endDate = new Date(event.endDate);
		if (isSameDay(startDate, endDate)) {
			return formatDate(event.startDate, 'd MMMM y', 'en-SA', '+0200');
		} else {
			return (
				formatDate(event.startDate, 'd MMMM y', 'en-SA', '+0200') +
				' - ' +
				formatDate(event.endDate, 'd MMMM y', 'en-SA', '+0200')
			);
		}
	}
}
