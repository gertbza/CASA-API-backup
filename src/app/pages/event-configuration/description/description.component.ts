import { Location } from '@angular/common';
import { GlobalsService } from '@services/globals.service';
import { ModalController } from '@ionic/angular';
import { PopupHelper } from '@utils/popup-helper';
import { ImageLibraryComponent } from './../image-library/image-library.component';
import { Component, OnInit, Input, SimpleChanges, ViewChild } from '@angular/core';
import { EditorComponent } from '@tinymce/tinymce-angular';
import { EventService } from '@services/event.service';
import { LoggerService } from '@services/logger.service';
import DOMPurify from 'dompurify';
import { Subscription } from 'rxjs';

@Component({
	selector: 'app-description',
	templateUrl: './description.component.html',
	styleUrls: ['./description.component.scss'],
})
export class DescriptionComponent implements OnInit {
	@ViewChild('editor') editor: EditorComponent;
	pageLoaded: boolean = false;
	eventDesc: string;
	tinyMCESettings = {};
	initialValue: any;

	eventDetailsSub: Subscription;

	constructor(
		private popupHelper: PopupHelper,
		private modalController: ModalController,
		public logger: LoggerService,
		public eventService: EventService,
		private globalsService: GlobalsService,
		private location: Location
	) {}

	ngOnInit() {
		this.eventDetailsSub = this.eventService.eventDetails.subscribe((eventDetails) => {
			if (eventDetails?.id) {
				this.onPageLoad();
			}
		});
	}

	ngOnDestroy() {
		this.eventDetailsSub?.unsubscribe();
	}

	// use to check if the page has been loaded, if true the it will refresh the data in the page
	ngOnChanges(changes: SimpleChanges) {
		if (changes.reloadPageData?.currentValue) {
			// on page load
			if (this.eventService.eventDetails.value?.id) {
				this.onPageLoad();
			}
		}
	}

	onPageLoad() {
		this.initialValue =
			this.eventService.eventDetails.value.eventDescriptionHtmlSafe.changingThisBreaksApplicationSecurity;

		this.logger.log('initial value', this.initialValue);
		// this is the setting for the Tiny MCE. it also adjust the height according to the parent div
		this.tinyMCESettings = {
			height: '100%',
			menubar: true,
			initialValue: '',
			toolbar_mode: 'scrolling',
			// toolbar_mode: 'wrap',
			// for custom mobile settings use the format below (https://www.tiny.cloud/docs/mobile/)
			mobile: {
				menubar: true,
				// toolbar: true,
				toolbar_mode: 'wrap',
				toolbar:
					'fullscreen | undo redo | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image',
			},

			plugins:
				'advlist lists charmap preview searchreplace visualblocks code fullscreen insertdatetime table paste wordcount imagetools',

			toolbar:
				'fullscreen | undo redo | bold italic underline | fontselect fontsizeselect formatselect | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | image',
			// plugins:
			// 	'print preview paste importcss searchreplace autolink autosave save directionality code visualblocks visualchars fullscreen image link media template codesample table charmap hr pagebreak nonbreaking anchor toc insertdatetime advlist lists wordcount imagetools textpattern noneditable help charmap quickbars emoticons',

			// toolbar:
			// 	'fullscreen | undo redo | bold italic underline strikethrough | fontselect fontsizeselect formatselect | alignleft aligncenter alignright alignjustify | outdent indent |  numlist bullist | forecolor backcolor removeformat | pagebreak | charmap emoticons | fullscreen  preview save print | insertfile image media template link anchor codesample | ltr rtl',

			// run function if there is a change in the blog editor
			setup: (editor) => {
				// editor.on('change', this.Save.bind(this));
			},
		};

		this.pageLoaded = true;
	}

	async imagesModals() {
		const modalController = await this.modalController.create({
			component: ImageLibraryComponent,
			// cssClass: customClass,
			backdropDismiss: false,
			componentProps: {
				passedEventId: this.eventService.eventDetails.value.id,
			},
		});

		await modalController.present().then((data) => {});

		await modalController.onDidDismiss().then((data) => {
			if (data.data) {
				let tempURL = `${this.globalsService.azureDirectImageURL}/eventhtml/event-html-${this.eventService.eventDetails.value.id}/${data.data.imageName}`;

				// add image to the tinyMCE content at the cursor
				this.editor.editor.execCommand(
					'mceInsertRawHTML',
					true,
					DOMPurify.sanitize(`<img src="${tempURL}" alt="" height="250" />`)
				);
			}
		});
	}

	Save() {
		let tempData = {
			id: this.eventService.eventDetails.value.id,
			eventDescriptionHtml: this.editor.editor.getContent(),
		};
		this.eventService.postEventDescription(tempData);
	}
}
