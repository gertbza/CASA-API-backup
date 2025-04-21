import { LoggerService } from '@services/logger.service';
import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import { EventService, eventInfoViewOnly, EventCpdDetails } from './event.service';
import { FileService } from './file.service';
import { ProfileService, UserProfile } from './profile.service';
import { PopupHelper } from '@utils/popup-helper';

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
  
      // Include both parent event and child events (if they exist)
      const sessions = [];
      
      // Always add parent event first
      sessions.push(eventDetails);
      
      // Add child events if they exist
      if (eventDetails.childEvents && eventDetails.childEvents.length > 0) {
        sessions.push(...eventDetails.childEvents);
      }
  
      // DOCUMENT STRUCTURE
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        putOnlyUsedFonts: true,
      });
  
      doc.setProperties({ title: 'CPD Certificate' });
  
      doc.setLineWidth(0.25);
      doc.rect(10, 10, 190, 277);
      
      // SET LOGO INTO DOCUMENT
      let logoAspectRatio = await this.getImageDetails(eventLogo);
      doc.addImage(eventLogo, 'PNG', 105 - (40 * logoAspectRatio) / 2, 25, 40 * logoAspectRatio, 40, 'center');
  
      doc.setFontSize(7);
      doc.setFont('Helvetica', 'normal');
      doc.text('This is to certify that', 105, 75, { align: 'center' });
  
      doc.setFontSize(17);
      doc.setFont('Helvetica', 'bold');
      let text = `${myUser.title ? myUser.title : ''} ${myUser.fname} ${myUser.lname} - ${
        myUser.councilRegistrationNo ? myUser.councilRegistrationNo : ''
      }`;
      doc.text(text, 105, 85, { maxWidth: 180, align: 'center' });
      
      let height = doc.getTextDimensions(text, { maxWidth: 180 }).h;
      let yPosition = 85 + height - 3;
  
      doc.setDrawColor(226, 226, 226);
      doc.line(65, yPosition, 150, yPosition);
  
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'normal');
      doc.text('Has participated in the following CPD activity:', 105, yPosition + 5, { align: 'center' });
  
      // PARENT EVENT NAME
      doc.setFontSize(14);
      doc.setFont('Helvetica', 'bold');
      doc.text(eventDetails.eventName, 105, 115, { align: 'center', maxWidth: 150 });
  
      // Set initial position for sessions section
      let currentY = 130;
  
      // Add "Sessions attended" label
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'bold');
      doc.text('Sessions Attended:', 30, currentY);
      currentY += 7;
      
      // Define column widths
      const col1Width = 100; // Event name
      const col2Width = 35;  // Clinical points
      const col3Width = 35;  // Ethical points
      const tableStartX = 20;
      
      // Draw table headers
      doc.setFillColor(240, 240, 240);
      doc.rect(tableStartX, currentY, col1Width, 8, 'F');
      doc.rect(tableStartX + col1Width, currentY, col2Width, 8, 'F');
      doc.rect(tableStartX + col1Width + col2Width, currentY, col3Width, 8, 'F');
      
      doc.setFontSize(8);
      doc.setFont('Helvetica', 'bold');
      doc.text('Session', tableStartX + 2, currentY + 5);
      doc.text('Clinical', tableStartX + col1Width + col2Width/2, currentY + 5, { align: 'center' });
      doc.text('Ethical', tableStartX + col1Width + col2Width + col3Width/2, currentY + 5, { align: 'center' });
      currentY += 8;
  
      // Draw table content
      let totalClinical = 0;
      let totalEthical = 0;
      
      // If it's the parent event (first item), style differently
      sessions.forEach((event, index) => {
        const isParent = index === 0 && sessions.length > 1;
        const eventName = isParent ? `${event.eventName} (Main Event)` : event.eventName;
        
        const textLines = doc.splitTextToSize(eventName, col1Width - 4);
        const eventNameHeight = Math.max(textLines.length * 5, 8);
        const cellHeight = Math.max(eventNameHeight, 16);
        
        // Highlight parent event with light color if there are child events
        if (isParent) {
          doc.setFillColor(245, 245, 245);
          doc.rect(tableStartX, currentY, col1Width + col2Width + col3Width, cellHeight, 'F');
        }
        
        // Draw cell borders for the event name
        doc.rect(tableStartX, currentY, col1Width, cellHeight);
        const textYPosition = currentY + (cellHeight / 2) - ((textLines.length * 5) / 2) + 2;
        doc.setFont(isParent ? 'Helvetica' : 'Helvetica', isParent ? 'bold' : 'normal');
        doc.text(textLines, tableStartX + 2, textYPosition);
        
        const halfHeight = cellHeight / 2;
        
        // Clinical column - Reference number
        doc.rect(tableStartX + col1Width, currentY, col2Width, halfHeight);
        doc.setFontSize(6);
        doc.setFont('Helvetica', 'normal');
        doc.text('Ref Number:', tableStartX + col1Width + 2, currentY + 3);
        doc.setFont('Helvetica', 'bold');
        doc.text(
          event.cpdRefNoClinical || '—', 
          tableStartX + col1Width + col2Width/2, 
          currentY + halfHeight - 2, 
          { align: 'center' }
        );
        
        // Clinical column - Points
        doc.rect(tableStartX + col1Width, currentY + halfHeight, col2Width, halfHeight);
        doc.setFontSize(6);
        doc.setFont('Helvetica', 'normal');
        doc.text('Points:', tableStartX + col1Width + 2, currentY + halfHeight + 3);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        const clinicalPoints = event.cpdPointsClinical || 0;
        doc.text(
          clinicalPoints > 0 ? clinicalPoints.toFixed(1) : '—', 
          tableStartX + col1Width + col2Width/2, 
          currentY + cellHeight - 2, 
          { align: 'center' }
        );
        totalClinical += clinicalPoints;
        
        // Ethical column - Reference number
        doc.rect(tableStartX + col1Width + col2Width, currentY, col3Width, halfHeight);
        doc.setFontSize(6);
        doc.setFont('Helvetica', 'normal');
        doc.text('Ref Number:', tableStartX + col1Width + col2Width + 2, currentY + 3);
        doc.setFont('Helvetica', 'bold');
        doc.text(
          event.cpdRefNoEthical || '—', 
          tableStartX + col1Width + col2Width + col3Width/2, 
          currentY + halfHeight - 2, 
          { align: 'center' }
        );
        
        // Ethical column - Points
        doc.rect(tableStartX + col1Width + col2Width, currentY + halfHeight, col3Width, halfHeight);
        doc.setFontSize(6);
        doc.setFont('Helvetica', 'normal');
        doc.text('Points:', tableStartX + col1Width + col2Width + 2, currentY + halfHeight + 3);
        doc.setFontSize(8);
        doc.setFont('Helvetica', 'bold');
        const ethicalPoints = event.cpdPointsEthical || 0;
        doc.text(
          ethicalPoints > 0 ? ethicalPoints.toFixed(1) : '—', 
          tableStartX + col1Width + col2Width + col3Width/2, 
          currentY + cellHeight - 2, 
          { align: 'center' }
        );
        totalEthical += ethicalPoints;
        
        currentY += cellHeight;
      });
  
      // Add total row
      doc.setFillColor(240, 240, 240);
      doc.rect(tableStartX, currentY, col1Width, 8, 'F');
      doc.rect(tableStartX + col1Width, currentY, col2Width, 8, 'F');
      doc.rect(tableStartX + col1Width + col2Width, currentY, col3Width, 8, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Total CPD Points', tableStartX + 2, currentY + 5);
      doc.text(totalClinical.toFixed(1), tableStartX + col1Width + col2Width/2, currentY + 5, { align: 'center' });
      doc.text(totalEthical.toFixed(1), tableStartX + col1Width + col2Width + col3Width/2, currentY + 5, { align: 'center' });
      
      currentY += 15;   
  
      // Signature section
      currentY += 15;
      let aspectRatio = await this.getImageDetails(signature);
      let heightSig = 35;
      let widthSig = heightSig * aspectRatio;
      if (aspectRatio > 2) {
        widthSig = 70;
        heightSig = widthSig / aspectRatio;
      }
  
      doc.setFontSize(8);
      doc.addImage(signature, 'PNG', 105 - widthSig / 2, currentY, widthSig, heightSig);
  
      currentY += heightSig + 2;
      doc.setDrawColor(226, 226, 226);
      doc.line(65, currentY, 150, currentY);
  
      currentY += 10;
      doc.setFont('Helvetica', 'bold');
      doc.text(
        eventDetails?.user?.title + ' ' + eventDetails?.user?.fname + ' ' + eventDetails?.user?.lname,
        105,
        currentY,
        { align: 'center' }
      );
  
      currentY += 10;
      doc.setFont('Helvetica', 'normal');
      doc.text('Please Keep this Certificate on Record for Audit Purposes', 105, currentY, { align: 'center' });
  
      currentY += 10;
      doc.text(`Date of completion: ${
        eventDetails?.currentUserSignedOut
          ? eventDetails?.currentUserSignedOut.slice(0, 10)
          : new Date().toISOString().slice(0, 10)
      }`, 105, currentY, { align: 'center' });
  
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
}