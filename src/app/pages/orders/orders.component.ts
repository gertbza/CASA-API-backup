import { Component, OnInit } from '@angular/core';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { LoggerService } from '@services/logger.service';
import { GlobalsService } from '@services/globals.service';
import { AuthGuard } from '@guards/auth.guard';
import { NavigateService } from '@services/navigate.service';
import { displayType, IOrder, OrdersService } from '@services/orders.service';
import { PopupHelper } from '@utils/popup-helper';

@Component({
	selector: 'app-orders',
	templateUrl: './orders.component.html',
	styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit {
	orders: IOrder[] = [];
	paidOrders: IOrder[] = [];
	completedOrders: IOrder[] = [];
	paidSearchString: string = '';
	completedSearchString: string = '';
	searchString: string = '';

	receivedAllEventsPast: boolean = false;

	pagePaid: number = 0;
	pageComplete: number = 0;
	page: number = 0;
	loadingData: boolean = false;
	allDataPaidLoaded: boolean = false;
	allDataCompleteLoaded: boolean = false;
	allDataLoaded: boolean = false;

	buttonArray: Array<buttonRowObj> = [
		{
			id: 'Complete',
			icon: 'checkmark-circle-outline',
			name: 'Completed <br />',
			authIndex: 'allowed',
			excludedStatues: [],
		},
	];

	constructor(
		public authGuard: AuthGuard,
		private logger: LoggerService,
		public navigateService: NavigateService,
		private ordersService: OrdersService,
		public globalsService: GlobalsService,
		private popupHelper: PopupHelper
	) {}

	async ngOnInit() {}

	ionViewWillEnter() {
		this.resetVariables();

		this.getOrders(true, 'manager-paid');
		this.getOrders(true, 'manager-complete');
		this.getOrders(true, 'user');
	}

	resetVariables() {
		this.pagePaid = 0;
		this.pageComplete = 0;
		this.page = 0;
		this.paidSearchString = '';
		this.completedSearchString = '';
		this.searchString = '';
		this.allDataCompleteLoaded = false;
		this.allDataPaidLoaded = false;
		this.allDataLoaded = false;
	}

	async getOrders(resetList: boolean = false, displayType: displayType) {
		this.loadingData = true;

		if (this.isManager()) {
			if (displayType === 'manager-complete') {
				let res = await this.ordersService.getOrders({
					page: this.pageComplete,
					searchText: this.completedSearchString,
					complete: true,
					packer: true,
				});
				if (res) {
					if (resetList) {
						this.completedOrders = res;
					} else if (res?.length > 0) {
						this.completedOrders = this.completedOrders.concat(res);
					} else {
						this.allDataCompleteLoaded = true;
						this.popupHelper.showToast('All items have been loaded', 'success');
					}
				}
			}

			if (displayType === 'manager-paid') {
				let res = await this.ordersService.getOrders({
					page: this.pagePaid,
					searchText: this.paidSearchString,
					paid: true,
					packer: true,
				});
				if (res) {
					if (resetList) {
						this.paidOrders = res;
					} else if (res?.length > 0) {
						this.paidOrders = this.paidOrders.concat(res);
					} else {
						this.allDataPaidLoaded = true;
						this.popupHelper.showToast('All items have been loaded', 'success');
					}
				}
			}
		}
		if (!this.isManager()) {
			if (displayType === 'user') {
				let res = await this.ordersService.getOrders({ page: this.page, searchText: this.searchString });
				if (res) {
					if (resetList) {
						this.orders = res;
					} else if (res?.length > 0) {
						this.orders = this.orders.concat(res);
					} else {
						this.allDataLoaded = true;
						this.popupHelper.showToast('All items have been loaded', 'success');
					}
				}
			}
		}

		this.loadingData = false;
	}

	search(displayType: displayType) {
		if (displayType === 'manager-complete') this.pageComplete = 0;
		if (displayType === 'manager-paid') this.pagePaid = 0;
		if (displayType === 'user') this.page = 0;
		// get list
		this.getOrders(true, displayType);
	}

	async doRefresh(ev, displayType: displayType) {
		this.resetVariables();
		// get receiving
		this.getOrders(true, displayType);
		if (ev?.target) {
			ev.target.complete();
		}
	}

	// loads this function every time the user has scrolled bellow 75% of the page
	async loadDataOnScroll(ev, displayType: displayType) {
		if (displayType === 'manager-complete') this.pageComplete += 1;
		if (displayType === 'manager-paid') this.pagePaid += 1;
		if (displayType === 'user') this.page += 1;

		await this.getOrders(false, displayType);
		ev.target.complete();
	}

	isManager() {
		return this.authGuard.canDisplay('6');
	}

	async exportOrdersToExcel(type: string) {
		let res = await this.ordersService.getOrders({
			page: this.pageComplete,
			complete: type === 'complete',
			paid: type === 'paid',
			export: true,
			packer: true,
		});
		this.ordersService.convertOrdersToExcel(res);
	}

	async completePacking(id: number) {
		await this.ordersService.completePacking(id);
		// refresh date
		this.doRefresh(true, 'manager-paid');
		this.doRefresh(true, 'manager-complete');
	}
}
