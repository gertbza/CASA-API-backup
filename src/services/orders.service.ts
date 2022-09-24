import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import * as XLSX from "xlsx";
import { GlobalsService } from './globals.service';
import { LoggerService } from './logger.service';


export interface IOrder  {
  id: number,
  checkedOut: boolean,
  paid: boolean,
  delivered: boolean,
  packed: boolean,
  address: string,
  createdAt: string,
  updatedAt: string,
  userId: number,
  products: [
      {
          id: number,
          name: string,
          description: string,
          price: number,
          delivery: boolean,
          collectAtEvent: boolean,
          orderedQuantity: number
      }
  ],
  user: {
      id: number,
      title: string,
      fname: string,
      lname: string,
      email: string,
      mobileNo: string
  }
}
@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  constructor(
    private logger: LoggerService,
    private globalsService: GlobalsService,
    private httpClient: HttpClient
  ) { }

  async convertOrdersToExcel(orders : any[]){
    let excelFile: any[]= []
    for(const item of orders){
      for(const product of item.products){
        excelFile.push({
          'Name': item.userName,
          'Email': item.email,
          'Mobile No': item.mobileNo,
          'Address': item.address,
          'Product Name': product.productName,
          'Quantity': product.quantity,
          'Date Placed': item.datePlaced,
          'Paid': item.paid,
          'Completed': item.completed
        })
      }
    }
    this.logger.log(excelFile, orders)
    const sheet = XLSX.utils.json_to_sheet(excelFile);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, `Orders-${this.getDate()}`);
    XLSX.write(workbook,{bookType:'xlsx', type:'buffer'})
    XLSX.write(workbook,{bookType:'xlsx', type:'binary'})
    XLSX.writeFile(workbook, `Orders-${this.getDate()}.xlsx`);
  }

  getDate(){
    let date = new Date();
    let dateString = date.getFullYear().toString();
    if((date.getMonth() + 1)<10){
      dateString += `0${(date.getMonth() + 1).toString() }`
    }
    else{
      dateString += `0${date.getMonth() + 1}`

    }
    if(date.getDate()<10){
      dateString += `0${date.getDate()}`

    }
    else{
      dateString += `${date.getDate()}`
    }
    this.logger.log(dateString, 'uhm');
        return dateString;
  }

  async getOrders(page: number = 0, rows: number = 10){
    let url = this.globalsService.baseUrl + `/dyn/orders?page=${page}&rows=${rows}`;
    try{
      let { result } = await lastValueFrom(this.httpClient.get<{ result: IOrder[] }>(url));
      return result;
    }
    catch(error){
      this.logger.log('error', error);
    }
    
  }
}

