import { map } from 'rxjs/operators';
import { interval, Observable, of } from 'rxjs';
import { Component, OnInit, EventEmitter } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-select-with-search',
	templateUrl: './select-with-search.component.html',
	styleUrls: ['./select-with-search.component.scss'],
})
export class SelectWithSearchComponent implements OnInit {
	searchText = '';
	dataArray: any;
	propertyToDisplay: string;
	uniqueId: string;
	selectedData: any;
	multiple: boolean;
	selectedDataChange: EventEmitter<any[]>;
	updatedValues: EventEmitter<any[]>;
	tempData: Observable<any>;
	event: any;
	viewWindowHeight;

	constructor(public popoverController: PopoverController, private logger: LoggerService) {}

	ngOnInit() {
		this.getPassedData();
		// this.viewWindowHeight = this.event.view.innerHeight - this.event.clientY - 125;
	}
	ionViewDidEnter() {}

	async getPassedData() {
		this.tempData = of(this.dataArray);
	}

	async ionViewWillEnter() {
		// emits the selected data
		this.logger.log('the data array', this.dataArray);
		(await this.popoverController.getTop()).onWillDismiss().then((data) => {
			this.selectedDataChange.emit(this.selectedData);
			this.updatedValues.emit(this.selectedData);
		});
	}

	// closes popover
	closePopover() {
		this.popoverController.dismiss(this.selectedData);
	}

	checkboxSelect(ev) {
		if (ev.detail.checked) {
			this.selectedData.push(ev.detail.value);
		} else {
			this.logger.log('unselected', ev.detail.value, this.selectedData);
			this.selectedData = this.selectedData.filter(
				(item) => item[this.uniqueId] !== ev.detail.value[this.uniqueId]
			);
			this.logger.log('the selected data', this.selectedData);
		}
	}

	isItemSelected(item: any) {
		return this.selectedData?.some((obj) => obj[this.uniqueId] === item[this.uniqueId]);
	}

	doesSelectedDataHaveData() {
		if (this.multiple) {
			if (this.selectedData?.length > 0) return true;
			else return false;
		} else {
			if (this.selectedData) return true;
			else return false;
		}
	}

	clearSelectedData() {
		if (this.multiple) {
			this.selectedData = [];
		} else {
			this.selectedData = null;
			this.closePopover();
		}
	}
}
