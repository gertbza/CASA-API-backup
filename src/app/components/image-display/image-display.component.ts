import { NGXLogger } from 'ngx-logger';
import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges, DoCheck } from '@angular/core';
import Viewer from 'viewerjs';

export class imageObj {
	id: number;
	image: string;
	name: string;
	uploaded: boolean;
	uploadProgress: number;
	edit: boolean;
	uploadError: boolean;
	url: string;

	constructor(image: string, fileName: string = null, uploaded: boolean = false, edit: boolean = false) {
		this.id = null;
		this.image = image;
		this.name = fileName;
		this.uploaded = uploaded;
		this.uploadProgress = 0;
		this.edit = edit;
		this.uploadError = false;
		this.url = '';
	}
}

@Component({
	selector: 'app-image-display',
	templateUrl: './image-display.component.html',
	styleUrls: ['./image-display.component.scss'],
})
export class ImageDisplayComponent implements OnInit, OnChanges {
	@Input() imageArray: Array<imageObj>;
	@Input() multipleImages: boolean = true;
	@Input() externalClickFunction: boolean = false;
	@Input() disableDeleteButton: boolean = false;
	@Input() disableEditButton: boolean = false;
	@Input() noOfImagesAcross: number = 3; // accepted numbers 1,2,3,4,6,12

	@Output() deleteImage: EventEmitter<any> = new EventEmitter();
	@Output() imageClick: EventEmitter<any> = new EventEmitter();
	@Output() editImage: EventEmitter<any> = new EventEmitter();

	// noOfRows = 0;
	// oldImageArrayLength: number = 0;
	currentIndex = -1;
	showFlag = false;
	uniqId = (Date.now() + Math.random()).toString();
	fullScreenImageArray = [];

	constructor(private logger: NGXLogger) {}

	ngOnInit() {}

	// this is run every time there is a change in the page
	// ngDoCheck() {
	// 	if (this.imageArray.length !== this.oldImageArrayLength) {
	// 		this.oldImageArrayLength = this.imageArray.length;
	// 		this.noOfRows = Math.ceil(this.imageArray.length / 3);
	// 		// this.logger.log(this.imageArray);
	// 	}
	// }

	imageClickFunction(index) {
		if (this.externalClickFunction) {
			this.imageClick.emit(index);
		} else {
			// open the image viewer
			const viewer = new Viewer(document.getElementById(this.uniqId), {
				hidden: function () {
					viewer.destroy();
				},
			});
			viewer.show();
		}
	}

	showFullScreenImage(index) {
		this.currentIndex = index;
		this.showFlag = true;
	}

	closeFullScreenImage() {
		this.showFlag = false;
		this.currentIndex = -1;
	}

	// doesn't work for arrays
	ngOnChanges(changes: SimpleChanges) {
		// if (changes.imageArray?.currentValue) {
		// }
	}
}
