import { Location } from '@angular/common';
import { Component, OnInit, ViewChild, AfterViewInit, Renderer2, ElementRef } from '@angular/core';
import { ModalController, PopoverController } from '@ionic/angular';
import { Platform } from '@ionic/angular';
import { NGXLogger } from 'ngx-logger';

@Component({
	selector: 'app-canvas-popover',
	templateUrl: './canvas-popover.component.html',
	styleUrls: ['./canvas-popover.component.scss'],
})
export class CanvasPopoverComponent implements OnInit, AfterViewInit {
	//new quote canvas view child for resizing
	@ViewChild('newQuoteCanvas', { static: false }) canvas: any;
	@ViewChild('canvasRow', { read: ElementRef }) canvasRow: ElementRef;
	canvasElement: any;

	popstateClosePopoverFn = this.backButtonClose.bind(this);

	//initialize variables for canvas
	drawing = false;
	signatureDraw = false;
	sketchDraw = false;
	firstDrawStart = true;
	selectedColour = '#000000';
	colours = ['#000000', '#9e2956', '#c2281d', '#de722f', '#edbf4c', '#5db37e', '#459cde', '#4250ad', '#802fa3'];
	selectedLineWidth = 2;
	lineWidth = 2;
	saveX: number;
	saveY: number;
	currentX: number;
	currentY: number;
	canvasSave = [];
	canvasSavePass: string;
	canvasSaveIndex = 0;

	constructor(
		private plt: Platform,
		private logger: NGXLogger,
		private modalController: ModalController,
		private popoverController: PopoverController,
		private _location: Location
	) {
		// add a navigation state so when the back button is pressed it removes this state
		history.pushState(null, null, location.href + '/popover');
		// add listener to popstate (when back button is pressed) and run function to close popover
		window.addEventListener('popstate', this.popstateClosePopoverFn);
	}

	ngOnInit() {}

	ionViewDidEnter() {
		//this change the canvas sizing to fit the available space
		this.canvasElement.height = this.canvasRow.nativeElement.clientHeight + '';
		this.canvasElement.width = this.canvasRow.nativeElement.clientWidth + '';

		this.clearDrawingAndAddWhiteBackground();

		// if it is a signature then add text
		if (this.signatureDraw) {
			let ctx = this.canvasElement.getContext('2d');
			ctx.fillStyle = 'grey';
			ctx.font = '20px Georgia';
			ctx.fillText('Please sign here ...', this.canvasElement.width / 2 - 160 / 2, this.canvasElement.height / 3);
		}

		//loads the previous image that was passed here
		if (this.canvasSavePass !== '') {
			let ctx = this.canvasElement.getContext('2d');
			let image = new Image();
			image.onload = function () {
				ctx.drawImage(image, 0, 0);
			};
			image.src = this.canvasSavePass;
			this.canvasSave[0] = this.canvasSavePass;
		}
	}
	ngAfterViewInit() {
		this.canvasElement = this.canvas.nativeElement;
	}

	//functions for canvas
	startDrawing(ev) {
		if (this.signatureDraw && this.firstDrawStart) {
			this.firstDrawStart = false;
			this.clearDrawingAndAddWhiteBackground();
		}

		this.drawing = true;
		const canvasPosition = this.canvasElement.getBoundingClientRect();
		if (typeof ev.touches !== 'undefined') {
			this.saveX = ev.touches[0].pageX - canvasPosition.x;
			this.saveY = ev.touches[0].pageY - canvasPosition.y;
		} else {
			this.saveX = ev.pageX - canvasPosition.x;
			this.saveY = ev.pageY - canvasPosition.y;
		}

		this.drawLine(this.saveX, this.saveY, this.saveX + 0.01, this.saveY + 0.01);
	}

	//mouse move will start drawing on the canvas
	moved(ev) {
		if (!this.drawing) return;
		const canvasPosition = this.canvasElement.getBoundingClientRect();

		if (typeof ev.touches !== 'undefined') {
			this.currentX = ev.touches[0].pageX - canvasPosition.x;
			this.currentY = ev.touches[0].pageY - canvasPosition.y;
		} else {
			this.currentX = ev.pageX - canvasPosition.x;
			this.currentY = ev.pageY - canvasPosition.y;
		}

		this.drawLine(this.saveX, this.saveY, this.currentX, this.currentY);

		this.saveX = this.currentX;
		this.saveY = this.currentY;
	}
	endDrawing(ev) {
		this.drawing = false;
	}

	drawLine(sX, sY, cX, cY) {
		let ctx = this.canvasElement.getContext('2d');
		ctx.lineJoin = 'round';
		ctx.strokeStyle = this.selectedColour;
		ctx.lineWidth = this.lineWidth;

		ctx.beginPath();
		ctx.moveTo(sX, sY);
		ctx.lineTo(cX, cY);
		ctx.closePath();

		ctx.stroke();
	}

	saveAndClose() {
		this.canvasSave[this.canvasSaveIndex] = this.canvasElement.toDataURL();
		this.closeModal();
	}
	saveAndNew() {
		this.canvasSave[this.canvasSaveIndex] = this.canvasElement.toDataURL();
		if (this.canvasSaveIndex < 10) {
			this.canvasSaveIndex++;
		}

		this.clearDrawingAndAddWhiteBackground();
	}

	clearDrawingAndAddWhiteBackground() {
		let ctx = this.canvasElement.getContext('2d');
		// ctx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
		ctx.fillStyle = 'white';
		ctx.fillRect(0, 0, this.canvasElement.width, this.canvasElement.height);
	}

	erase() {
		this.selectedLineWidth = this.lineWidth;
		this.lineWidth = 20;
		this.selectedColour = '#ffffff';
	}

	selectColour(colour: string) {
		this.lineWidth = this.selectedLineWidth;
		this.selectedColour = colour;
	}

	closeModal() {
		this.modalController.dismiss(this.canvasSave);
	}
	closePopover(save: boolean) {
		this.canvasSave[this.canvasSaveIndex] = this.canvasElement.toDataURL();
		if (save) this.popoverController.dismiss(this.canvasSave);
		else this.popoverController.dismiss('');
	}

	backButtonClose() {
		if (this.drawing) this.closeModal;
		else this.closePopover(false);
	}

	ionViewWillLeave() {
		// if (this.signatureDraw === true) {
		// 	this.canvasSave[0] = this.canvasElement.toDataURL();
		// }

		// remove listener
		window.removeEventListener('popstate', this.popstateClosePopoverFn);
		// checks if the page is closing without pressing the back button. if try then go back is run so the added url is removed
		if (location.href.includes('/popover')) {
			this._location.back();
		}
	}
}
