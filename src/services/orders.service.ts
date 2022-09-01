import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  constructor() { }

  async convertOrdersToExcel(orders : any[]){
		//TODO: make the excel file
	}
}
