import { GlobalsService } from '@services/globals.service';
import { EventService } from '@services/event.service';
import { FileService } from '@services/file.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { saveAs as fileDownloader } from 'file-saver';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { PopupHelper } from '@utils/popup-helper';
import { excelImportFailType, MemberService } from '@services/member.service';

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

	errorList: excelImportFailType['result'] = [];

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
			this.eventService.convertInvitedToExcel(this.eventInfo?.id);

			// this will start a download of the file
			// Note in the future this library can be replaced with https://web.dev/file-system-access/
			// fileDownloader(
			// 	this.globalsService.azureDirectImageURL + '/commonfiles/eventInviteBulkUpload.xlsx',
			// 	'bulkUpload'
			// );
		} else if (this.context == 'members') {
			this.memberService.convertUsersToExcel();
		}
	}

	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			// save file to API
			let uploadType = '';
			let id = -1;
			if (this.context == 'invitations') {
				uploadType = 'eventInvite';
				id = this.eventInfo!.id;
			} else if (this.context == 'members') {
				uploadType = 'membersImport';
			}

			try {
				// get file name
				let ext = '.' + item.name.split('.').pop();
				let fileName = item.name.replace(/\.[^/.]+$/, ''); // + new Date().getTime();
				// upload file
				let results: any = await lastValueFrom(this.fileService.postFile(item, fileName, uploadType, id));
				// if successful then process the excel data
				if (results?.response?.results[0]?.message === 'Success') {
					if (this.context == 'invitations') {
						let result = await this.memberService.processBulkUpload({
							fileName: fileName + ext,
							eventId: this.eventInfo.id,
						});

						this.errorList = result?.result;
					} else if (this.context == 'members') {
						let result = await this.memberService.processBulkUpload({ fileName: fileName + ext });
						this.errorList = result?.result;
					}
				} else {
					if (results?.response?.results[0]?.error) {
						this.popupHelper.showToast(results?.response?.results[0]?.error, 'danger', 0);
					} else {
						this.popupHelper.showToast(`Import failed. Please try again`, 'danger', 0);
					}
				}
			} catch (error) {
				this.logger.error('add-bulk-member.component - upload file - error', error);

				if (
					!(
						error?.toString()?.includes('File is too large') ||
						error?.toString()?.includes('File format not supported')
					)
				) {
					this.popupHelper.showToast(`Import failed. Please try again`, 'danger', 0);
				}
				// throw error;
			}
		}

		// this is so a file with the same name can be uploaded again
		this.fileInput.nativeElement.value = null;
		// this.closePopover();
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
