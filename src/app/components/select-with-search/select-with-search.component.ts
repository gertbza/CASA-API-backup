import { Observable, of } from 'rxjs';
import { Component, OnInit, EventEmitter, ViewChild } from '@angular/core';
import { IonCheckbox, PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-select-with-search',
	templateUrl: './select-with-search.component.html',
	styleUrls: ['./select-with-search.component.scss'],
})
export class SelectWithSearchComponent implements OnInit {
	@ViewChild('selectAllCheckbox') selectAllCheckbox: IonCheckbox;
	@ViewChild('clearAllCheckbox') clearAllCheckbox: IonCheckbox;

	title: string;
	searchText = '';
	dataArray: any = [];
	propertyToDisplay: string;
	uniqueId: string;
	selectedData: any;
	multiple: boolean;
	selectedDataChange: EventEmitter<any[]>;
	updatedValues: EventEmitter<any[]>;
	event: any;
	// for cancel option
	originalSelectedData: any[] = [];

	constructor(public popoverController: PopoverController, public logger: LoggerService) {}

	ngOnInit() {
		try {
			if (this.selectedData) {
				this.originalSelectedData = JSON.parse(JSON.stringify(this.selectedData));
			}
		} catch (error) {
			this.logger.error('select-with-search.component - failed to parse selected data');
		}
	}
	ionViewDidEnter() {}

	async ionViewWillEnter() {
		// this is so the click background dismiss can be used that the data will still be emitted
		(await this.popoverController.getTop()).onWillDismiss().then((data) => {
			this.selectedDataChange.emit(this.selectedData);
			this.updatedValues.emit(this.selectedData);
		});
	}

	// closes popover
	closePopover() {
		this.logger.log('closePopover', this.selectedData);
		this.popoverController.dismiss();
	}

	checkboxSelect(ev) {
		if (ev.detail.checked) {
			if (!this.isItemSelected(ev.detail.value)) {
				this.clearAllCheckbox.checked = false;
				this.selectedData.push(ev.detail.value);
				this.logger.log('added new item', this.selectedData);
			}
		} else {
			this.selectAllCheckbox.checked = false;
			this.selectedData = this.selectedData?.filter(
				(item) => item[this.uniqueId] !== ev.detail.value[this.uniqueId]
			);
			this.logger.log('removed item', this.selectedData);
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

	selectAll() {
		if (this.selectedData?.length < this.dataArray?.length) {
			this.clearAllCheckbox.checked = false;
			this.selectedData = this.dataArray;
		}
		this.logger.log('the check', this.selectedData?.length < this.dataArray?.length, ' SelectAll', this.selectedData, this.dataArray);
	}

	clearAll() {
		if (this.selectedData?.length > 0) {
			this.selectAllCheckbox.checked = false;
			this.selectedData = [];
		}
		this.logger.log('the check',this.selectedData?.length < this.dataArray?.length, ' ClearAll', this.selectedData);
	}

	cancelChanges() {
		// this is needed otherwise the ordinal selected data will change due to is using the same memory storage locations
		this.selectedData = this.originalSelectedData;
		this.closePopover();
	}
}
