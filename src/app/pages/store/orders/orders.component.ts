import { eventPeriodOptions, eventType } from '@services/event.service';
import { EventService } from '@services/event.service';
import { ScannerHelper } from '@utils/scanner-helper';
import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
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
import { OrdersService } from '@services/orders.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.scss'],
})
export class OrdersComponent implements OnInit {
  cart: orderType[] = [];
  orders: any[] = [];
  paidOrders: any[] = [];
  completedOrders: any[] = [];
  paidSearchString: string = '';
  completedSearchString: string = '';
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
    await this.getOrders();
  }

  getOrders(){
    this.paidOrders= [];
    this.completedOrders = [];
    this.paidSearchString = '';
    this.completedSearchString = '';
    this.orders = [];
    this.orders.push(
      {
        userName: 'Gert',
        products: [
          {
            productName: 'Product 1',
            quantity: 2
          },
          {
            productName: 'Produc 2',
            quantity: 3
          }],
        address: 'Pretoria',
        email: 'user1@gmail.com',
        mobileNo: '0618046327',
        paid: false,
        completed: false,
        datePlaced: '1 Sptember 2020',
        orderAmount: 100
      },
      {
        userName: 'Abdel',
        products: [
          {
            productName: 'Product 1',
            quantity: 2
          },
          {
            productName: 'Produc 2',
            quantity: 1
          }],
        address: 'Pretoria',
        email: 'user1@gmail.com',
        mobileNo: '0618046327',
        paid: false,
        completed: true,
        datePlaced: '7 April 2000',
        orderAmount: 100
      },
      {
        userName: 'Thabo',
        products: [
          {
            productName: 'trust me 2',
            quantity: 1
          }],
        address: 'Pretoria',
        email: 'user1@gmail.com',
        mobileNo: '0618046327',
        paid: true,
        completed: false,
        datePlaced: '01 January 2000',
        orderAmount: 100
      },
      {
        userName: 'Guy',
        products: [
          {
            productName: 'product 1',
            quantity: 2
          },
          {
            productName: 'product 2',
            quantity: 1
          }],
        address: 'Pretoria',
        email: 'user2@gmail.com',
        mobileNo: '0618046327',
        paid: true,
        completed: true,
        datePlaced: '11 April 2000',
        orderAmount: 100
      });
      this.logger.log('view all the orders', this.orders);
      this.completedOrders = this.orders.filter(order => order.completed== true);
      this.paidOrders = this.orders.filter(order => order.paid == true);
      this.logger.log('view all paidOrders', this.orders);
      this.logger.log('view all completedOrders', this.completedOrders);
  }

  isManager(){
    return this.globalsService.configData.userRoles.some(e=>e.id == 5)
  }

  getRibbonBackgroudColor(theBool: boolean){
    if(theBool){
      return 'green';
    }
    return 'blue';
  }

  getRibbonText(theBool: boolean){
    if(theBool){
      return 'Completed';
    }
    return 'Ordered';
  }

  searchOrder(event, tab){
    this.logger.log('we searched', event, tab);
    if(event.detail.value == ''){
      if(tab == 'paid'){
        return this.paidOrders = this.orders.filter(order => order.paid == true);
      }else{
        return this.completedOrders = this.orders.filter(order => order.completed == true);
      }
    }
    if(tab == 'paid'){
      return this.paidOrders = this.orders.filter(order => order.paid == true 
        && (
          order.userName.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.email.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.mobileNo.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.address.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.products.filter(product => product.productName.toLowerCase().includes(event.detail.value.toLowerCase())).length > 0));
    }
    else if(tab == 'completed'){
      return this.completedOrders = this.orders.filter(order => order.completed == true
        && (
          order.userName.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.email.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.mobileNo.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.address.toLowerCase().includes(event.detail.value.toLowerCase())
          || order.products.filter(product => product.productName.toLowerCase().includes(event.detail.value.toLowerCase())).length > 0));
    }
  }

	async doRefresh(ev) {
    this.logger.log('does nothing for now');
    await this.getOrders();
    ev.target.complete();
  }

  exportOrdersToExcel(){
    this.ordersService.convertOrdersToExcel(this.orders);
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