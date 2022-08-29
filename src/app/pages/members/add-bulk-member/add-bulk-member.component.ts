import { GlobalsService } from '@services/globals.service';
import { EventService } from '@services/event.service';
import { FileService } from '@services/file.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { saveAs as fileDownloader } from 'file-saver';
import { LoggerService } from '@services/logger.service';
import { lastValueFrom } from 'rxjs';
import { PopupHelper } from '@utils/popup-helper';
import { MemberService } from '@services/memeber.service';

@Component({
	selector: 'app-add-bulk-member',
	templateUrl: './add-bulk-member.component.html',
	styleUrls: ['./add-bulk-member.component.scss'],
})
export class AddBulkMemberComponent implements OnInit {
	// context for different applications
	context: string = 'members';
	eventInfo = null;
	type: string = ''
	fileLocation: string = '../../assets/files/bulkUpload.xlsm';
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
		if(this.context == 'invitations'){
			fileDownloader(this.fileLocation, 'bulkUpload.xlsm')
		}
		else if(this.context == 'members'){
			this.memberService.convertUsersToExcel();
		}
	}

	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			// save file to API
			//TODO: Find a way to download the file and check it contains correct information
			// this.logger.log(
			// 	'file to be uploaded',
			// 	item,
			// 	'item name',
			// 	item.name,
			// 	'file type',
			// 	item.type,
			// 	'event id',
			// 	this.eventInfo.id
			// );
			if(this.context == 'invitations'){
				let results: any = await lastValueFrom(
					this.fileService.postFile(item, item.name.replace(/\.[^/.]+$/, ''), 'eventInvite', this.eventInfo!.id)
				);
				if (results.message === 'Success') {
					//TODO: After uploading file trigger the importation of event list
					results = await this.eventService.processEventInvitation(this.eventInfo!.id, item.name);
				} else {
					this.popupHelper.showToast(`import failed. Please try again`, 'danger');
				}
			}
			else if(this.context == 'members'){
				this.logger.log('members1');
				let results: any = await lastValueFrom( this.fileService.postFile(item, item.name, 'member', 0));
				this.logger.log('members1 done');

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
