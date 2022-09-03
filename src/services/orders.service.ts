import { Injectable } from '@angular/core';
import * as XLSX from "xlsx";
import { LoggerService } from './logger.service';

@Injectable({
  providedIn: 'root'
})
export class OrdersService {

  constructor(
    private logger: LoggerService,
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
}

