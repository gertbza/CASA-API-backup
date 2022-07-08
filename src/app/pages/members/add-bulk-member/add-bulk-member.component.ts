import { FileService } from '@services/file.service';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { saveAs as fileDownloader } from 'file-saver';

@Component({
	selector: 'app-add-bulk-member',
	templateUrl: './add-bulk-member.component.html',
	styleUrls: ['./add-bulk-member.component.scss'],
})
export class AddBulkMemberComponent implements OnInit {
	// context for different applications
	context: string = 'members';

	fileLocation: string = '../../../assets/files/bulkUpload.xlsx';
	@ViewChild('imageInput') fileInput: ElementRef<HTMLInputElement>;
	fileList: fileType[] = [];
	constructor(private popCtrl: PopoverController, private fileService: FileService) {}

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
