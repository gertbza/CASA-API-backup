import { Component, OnInit, EventEmitter, ViewChild } from '@angular/core';
import { IonCheckbox, IonSearchbar, PopoverController } from '@ionic/angular';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-select-with-search',
	templateUrl: './select-with-search.component.html',
	styleUrls: ['./select-with-search.component.scss'],
})
export class SelectWithSearchComponent implements OnInit {
	@ViewChild('selectAllCheckbox') selectAllCheckbox: IonCheckbox;
	@ViewChild('clearAllCheckbox') clearAllCheckbox: IonCheckbox;
	@ViewChild('searchbar') searchbar: IonSearchbar;

	title: string;
	searchText = '';
	dataArray: any;
	propertyToDisplay: string;
	uniqueId: string;
	selectedData: any;
	multiple: boolean;
	includeDescription: boolean;
	selectedDataChange: EventEmitter<any[]>;
	updatedValues: EventEmitter<any[]>;
	event: any;
	// for cancel option
	originalSelectedData: any[] = [];
	withFooter: boolean = true;

	constructor(public popoverController: PopoverController, public logger: LoggerService) {}

	ngOnInit() {
		// this is to sent the selected data to an empty array so things like .push work
		if (!this.selectedData && this.multiple) {
			this.selectedData = [];
		}
		try {
			if (this.selectedData) {
				this.originalSelectedData = JSON.parse(JSON.stringify(this.selectedData));
			}
		} catch (error) {
			this.logger.error('select-with-search.component - failed to parse selected data');
		}
	}
	ionViewDidEnter() {
		this.searchbar.setFocus();
	}

	async ionViewWillEnter() {
		// this is so the click background dismiss can be used that the data will still be emitted
		(await this.popoverController.getTop()).onWillDismiss().then((data) => {
			console.log(this.selectedData);

			this.selectedDataChange.emit(this.selectedData);
			this.updatedValues.emit(this.selectedData);
		});
	}

	// closes popover
	closePopover() {
		this.popoverController.dismiss();
	}

	checkboxSelect(ev) {
		if (ev.detail.checked) {
			if (!this.isItemSelected(ev.detail.value)) {
				this.clearAllCheckbox.checked = false;
				this.selectedData?.push(ev.detail.value);
			}
		} else {
			this.selectAllCheckbox.checked = false;
			this.selectedData = this.selectedData?.filter(
				(item) => item[this.uniqueId] !== ev.detail.value[this.uniqueId]
			);
		}
	}

	isItemSelected(item: any) {
		if (Array.isArray(this.selectedData)) {
			return this.selectedData?.some((obj) => obj[this.uniqueId] === item[this.uniqueId]);
		} else return false;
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
		this.logger.log('SelectAll', this.selectedData);
	}

	clearAll() {
		if (this.selectedData?.length > 0) {
			this.selectAllCheckbox.checked = false;
			this.selectedData = [];
		}
		this.logger.log('ClearAll', this.selectedData);
	}

	cancelChanges() {
		// this is needed otherwise the ordinal selected data will change due to is using the same memory storage locations
		if (this.multiple) {
			this.selectedData = this.originalSelectedData;
		}

		this.closePopover();
	}
}
