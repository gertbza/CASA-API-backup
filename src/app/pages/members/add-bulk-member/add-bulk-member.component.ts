import { GlobalsService } from '@services/globals.service';
import { EventService } from '@services/event.service';
import { FileService } from '@services/file.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { saveAs as fileDownloader } from 'file-saver';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { PopupHelper } from '@utils/popup-helper';
import { MemberService } from '@services/member.service';

@Component({
	selector: 'app-add-bulk-member',
	templateUrl: './add-bulk-member.component.html',
	styleUrls: ['./add-bulk-member.component.scss'],
})
export class AddBulkMemberComponent implements OnInit {
	// context for different applications
	context: string = 'members';
	eventInfo = null;
	type: string = '';
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;
	fileList: fileType[] = [];
	constructor(
		private popCtrl: PopoverController,
		private fileService: FileService,
		private logger: LoggerService,
		private popupHelper: PopupHelper,
		private globalsService: GlobalsService,
		private eventService: EventService,
		private memberService: MemberService
	) {}

	ngOnInit() {}

	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	async downloadTemplateFile() {
		if (this.context == 'invitations') {
			// this will start a download of the file
			// Note in the future this library can be replaced with https://web.dev/file-system-access/
			fileDownloader(this.globalsService.azureDirectImageURL + '/commonfiles/bulkUpload.xlsm', 'bulkUpload');
		} else if (this.context == 'members') {
			this.memberService.convertUsersToExcel();
		}
	}

	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			// save file to API
			if (this.context == 'invitations') {
				try {
					let results: any = await lastValueFrom(
						this.fileService.postFile(
							item,
							item.name.replace(/\.[^/.]+$/, ''),
							'eventInvite',
							this.eventInfo!.id
						)
					);
					if (results?.response?.results[0]?.message === 'Success') {
						results = await this.eventService.processEventInvitation(this.eventInfo!.id, item.name);
					} else {
						this.popupHelper.showToast(`Import failed. Please try again`, 'danger');
					}
				} catch (error) {
					this.popupHelper.showToast(`Import failed. Please try again`, 'danger');
					this.logger.error('add-bulk-member.component - upload file - error', error);
					throw error;
				}
			} else if (this.context == 'members') {
				try {
					// post file to API
					let results: any = await lastValueFrom(
						this.fileService.postFile(item, item.name, '', -1, '', '/dyn/import-members')
					);
					this.popupHelper.showToast('File uploaded successfully', 'success');
				} catch (error) {
					this.popupHelper.showToast('Failed to import file.', 'danger');
					this.logger.error('add-bulk-member.component - upload file - error', error);
					this.fileInput.nativeElement.value = null;
					throw error;
				}
			}
		}
		// this is so a file with the same name can be uploaded again
		this.fileInput.nativeElement.value = null;
		this.closePopover();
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
