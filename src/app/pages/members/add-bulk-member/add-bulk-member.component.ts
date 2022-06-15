import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { PopoverController } from '@ionic/angular';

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
	constructor(private popCtrl: PopoverController) {}

	ngOnInit() {}

	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

	downloadTemplateFile() {
		window.open(this.fileLocation, '_blank');
		/**
		 * Server file download logic will be implemented once APIs are ready
		 */
	}

	async saveFile(ev) {
		const files: Array<File> = ev.target.files;
		for (const item of files) {
			this.fileList.push({
				file: item,
				icon: '/assets/icons/file.jpeg',
				name: item.name,
				uploaded: true,
				uploadProgress: 0,
				disableButton: false,
			});
		}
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
