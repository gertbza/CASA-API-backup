import { EventService } from '@services/event.service';
import { FileService } from '@services/file.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { saveAs as fileDownloader } from 'file-saver';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { PopupHelper } from '@utils/popup-helper';

@Component({
	selector: 'app-add-bulk-member',
	templateUrl: './add-bulk-member.component.html',
	styleUrls: ['./add-bulk-member.component.scss'],
})
export class AddBulkMemberComponent implements OnInit {
	// context for different applications
	context: string = 'members';
	eventInfo = null;

	fileLocation: string = '../../../assets/files/bulkUpload.xlsx';
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;
	fileList: fileType[] = [];
	constructor(
		private popCtrl: PopoverController,
		private fileService: FileService,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private eventService: EventService
	) {}

	ngOnInit() {}

	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	async downloadTemplateFile() {
		// this will start a download of the file
		fileDownloader(this.fileLocation, 'bulkUpload');
	}

	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			// save file to API
			//TODO: Find a way to download the file and check it contains correct information
			this.logger.log(
				'file to be uploaded',
				item,
				'item name',
				item.name,
				'file type',
				item.type,
				'path?',
				this.fileLocation,
				'event id',
				this.eventInfo.id
			);
			let results: any = await lastValueFrom(
				this.fileService.postFile(item, item.name.replace(/\.[^/.]+$/, ''), 'eventInvite', this.eventInfo!.id)
			);
			if (results.message === 'Success') {
				//TODO: After uploading file trigger the importation of event list
				results = await this.eventService.processEventInvitation(this.eventInfo!.id, item.name);
			} else {
				this.popupHelper.showToast(`import failed. Please try again`, 'danger');
			}
			this.closePopover();
		}
		// this is so a file with the same name can be uploaded again
		this.fileInput.nativeElement.value = null;
	}
}

interface fileType {
	file?: File;
	name: string;
	uploaded?: boolean;
	uploadProgress: number;
	uploadError?: boolean;
	icon: string;
	disableButton: boolean;
}
