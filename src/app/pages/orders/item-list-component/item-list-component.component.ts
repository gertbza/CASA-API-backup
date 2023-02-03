import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { NavigateService } from '@services/navigate.service';
import { displayType, IOrder, OrdersService } from '@services/orders.service';

@Component({
	selector: 'app-item-list-component',
	templateUrl: './item-list-component.component.html',
	styleUrls: ['./item-list-component.component.scss'],
})
export class ItemListComponentComponent implements OnInit {
	@Input() orders: IOrder[] = null;
	@Input() searchString: string = null;
	@Input() displayType: displayType = null;
	@Output() confirmButton: EventEmitter<number> = new EventEmitter();

	constructor(
		private ordersService: OrdersService,
		public navigateService: NavigateService,
		private logger: LoggerService
	) {}

	ngOnInit() {}

	getRibbonBackgroundColor(theBool: boolean) {
		if (theBool) {
			return 'var(--ion-color-success)';
		}
		return 'var(--ion-color-warning)';
	}

	getRibbonText(theBool: boolean) {
		if (theBool) {
			return 'Completed';
		}
		return 'Ordered';
	}

	exportOrdersToExcel(type: string = 'all') {
		// this.ordersService.convertOrdersToExcel(this.orders);
		//TODO: find out what the pages are for and if paid should be false at any point?
		this.logger.log('the selected type is', type);
		this.ordersService.getExportData(type);
	}
}
