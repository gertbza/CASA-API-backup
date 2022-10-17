import { eventPeriodOptions, eventType } from '@services/event.service';
import { EventService } from '@services/event.service';
import { ScannerHelper } from '@utils/scanner-helper';
import { Component, OnInit } from '@angular/core';
import { DatePipe, formatDate } from '@angular/common';
import { buttonRowObj } from '@components/button-row/button-row.component';
import { Router } from '@angular/router';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';
import { ProfileService } from '@services/profile.service';
import { PictureSketchHelper } from '@utils/picture-sketch-helper';
import { CertificateService } from '@services/certificate.service';
import { PopoverController } from '@ionic/angular';
import { UploadsComponent } from '@pages/event-configuration/uploads/uploads.component';
import { GlobalsService } from '@services/globals.service';
import { AuthGuard } from '@guards/auth.guard';
import { cartItemsType, shopListType } from '@services/store.service';
import { NavigateService } from '@services/navigate.service';
import { IOrder, OrdersService } from '@services/orders.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit {
  cart: orderType[] = [];
  orders: IOrder[] = [];
  paidOrders: IOrder[] = [];
  completedOrders: IOrder[] = [];
  paidSearchString: string = '';
  receivedAllEventsPast: boolean = false;
  completedSearchString: string = '';
  page: number = 0;
  rows: number = 25;
  buttonArray: Array<buttonRowObj> = [
		{
			id: 'Complete',
			icon: 'checkmark-circle-outline',
			name: 'Completed <br />',
      authIndex: 'allowed',
			excludedStatues: [],
		}
  ];
  
  constructor(
    public authGuard: AuthGuard,
    private logger: LoggerService,
    public navigateService: NavigateService,
    private ordersService: OrdersService,
    public globalsService: GlobalsService,
  ) { }

  async ngOnInit() {
    this
    await this.getOrders(this.page, this.rows);
  }

  async getOrders(pageNumber: number= 0 , amountOfRows: number= 25){
    this.paidOrders= [];
    this.completedOrders = [];
    this.paidSearchString = '';
    this.completedSearchString = '';
    if(this.page != 0){
      let orderList = await this.ordersService.getOrders(pageNumber, amountOfRows);
      this.orders.push(...orderList);
    }
    else{
      this.orders = await this.ordersService.getOrders();
    }
    this.logger.log('view all the orders', this.orders);
    this.completedOrders = this.orders.filter(order => order.checkedOut== true);
    this.paidOrders = this.orders.filter(order => order.paid == true);
    this.logger.log('view all paidOrders', this.orders);
    this.logger.log('view all completedOrders', this.completedOrders);
    this.receivedAllEventsPast = true;
  }

  isManager(){
    return this.globalsService.configData.userRoles.some(e=>e.id == 5);
  }

  getRibbonBackgroudColor(theBool: boolean){
    if(theBool){
      return 'var(--ion-color-success)';
    }
    return 'var(--ion-color-warning)';
  }

  getRibbonText(theBool: boolean){
    if(theBool){
      return 'Completed';
    }
    return 'Ordered';
  }

  getOrderAmount(id: number){
    let order = this.orders.find(order => order.id == id);
    let totalCost = 0;
    order.products.forEach(product => {
      totalCost += product.orderedQuantity * product.price;
    });
    return totalCost;
  }

  async search(event, tab){
    this.logger.log('we searched', event,event.detail.value, tab, ' the paid search string =>', this.paidSearchString);
    if(event.detail.value == ''){
      if(tab == 'paid'){
        return this.paidOrders = this.orders.filter(order => order.paid == true);
      }else{
        return this.completedOrders = this.orders.filter(order => order.checkedOut == true);
      }
    }
    if(tab == 'paid'){
      return this.paidOrders = this.orders.filter(order => order.paid == true 
        && (
          order?.user.fname?.toLowerCase().includes(event.detail.value.toLowerCase())
          ||order?.user.lname?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.user.email?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.user.mobileNo?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.address?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.createdAt?.toLowerCase().includes(event.detail.value.toLowerCase())
          || this.getRibbonText(order?.checkedOut).toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.products?.filter(product => product.name?.toLowerCase().includes(event.detail.value.toLowerCase())).length > 0));
    }
    else if(tab == 'completed'){
      return this.completedOrders = this.orders.filter(order => order.checkedOut == true
        && (
          order?.user.fname?.toLowerCase().includes(event.detail.value.toLowerCase())
          ||order?.user.lname?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.user.email?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.user.mobileNo?.toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.address?.toLowerCase().includes(event.detail.value.toLowerCase())
          || this.getRibbonText(order?.checkedOut).toLowerCase().includes(event.detail.value.toLowerCase())
          || order?.products?.filter(product => product?.name?.toLowerCase().includes(event.detail.value.toLowerCase())).length > 0));
    }
  }

	async doRefresh(ev) {
    this.logger.log('does nothing for now');
    this.page = 0;
    await this.getOrders();
    ev.target.complete();
  }

  exportOrdersToExcel(type: string= 'all'){
    // this.ordersService.convertOrdersToExcel(this.orders);
    //TODO: find out what the pages are for and if paid should be false at any point?
    this.logger.log('the selected type is', type);
    this.ordersService.getExportData(type);
  }

}

export interface orderType {
  userId: number,
	products: shopListType[];
	name: string;
	description: string;
	price: number;
	categoryId: number;
  completed: boolean,
  paid: boolean,
  deliveryAddress: string,
  datePlaced: string
}