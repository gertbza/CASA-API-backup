import { LoggerService } from '@services/logger.service';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SelectWithSearchComponent } from '@components/select-with-search/select-with-search.component';
import { PopoverController } from '@ionic/angular';

@Component({
	selector: 'app-select-with-search-item',
	templateUrl: './select-with-search-item.component.html',
	styleUrls: ['./select-with-search-item.component.scss'],
})
export class SelectWithSearchItemComponent implements OnInit {
	@Input() title: string;
	@Input() selectedData: any;
	@Input() propertyToDisplay: string = 'name';
	@Input() uniqueId: string = 'id';
	@Input() dataArray: any[];
	@Input() label: string;
	@Input() placeholder: string = 'Select item';
	@Input() position: string = 'stacked';
	@Input() multiple: boolean = false;
	@Input() defaultOpts: string;
	@Input() readonly: boolean = false;
	@Input() withFooter: boolean = true;
	@Input() includeDescription: boolean = false;

	@Output() selectedDataChange: EventEmitter<any> = new EventEmitter();
	@Output() updatedValues: EventEmitter<any> = new EventEmitter();

	constructor(
		private popoverController: PopoverController,
		private logger: LoggerService // private selectWithSearchComponent: SelectWithSearchComponent
	) {}

	ngOnInit() {}

	async ionSelectWithSearch(ev) {
		if (this.readonly) return;

		const popover = await this.popoverController.create({
			component: SelectWithSearchComponent,
			cssClass: 'popover-width-large',
			// event: ev,
			// cssClass: 'popover-ion-select-with-search',
			backdropDismiss: true,
			translucent: false,
			animated: true,
			componentProps: {
				presentingElement: await this.popoverController.getTop(),
				title: this.title,
				defaultOpts: this.defaultOpts,
				dataArray: this.dataArray,
				selectedData: this.selectedData,
				propertyToDisplay: this.propertyToDisplay,
				multiple: this.multiple,
				includeDescription: this.includeDescription,
				selectedDataChange: this.selectedDataChange,
				updatedValues: this.updatedValues,
				event: ev,
				uniqueId: this.uniqueId,
				withFooter: this.withFooter,
			},
		});

		await popover.present().then((data) => {});

		await popover.onDidDismiss().then(async (data) => {});
	}

	getSelectDataNames() {
		if (this.multiple) {
			return this.selectedData?.map((obj) => obj[this.propertyToDisplay]).join(', ');
		} else {
			return this.selectedData[this.propertyToDisplay];
		}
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
}
