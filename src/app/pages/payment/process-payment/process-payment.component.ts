import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-process-payment',
  templateUrl: './process-payment.component.html',
  styleUrls: ['./process-payment.component.scss'],
})
export class ProcessPaymentComponent implements OnInit {
  path:string;
  activateBack:string = 'true' 
  paymentDetails={
    merchant:"Paygate Test",
    reference:"asfgjh_8763463",
    transactionDate:new Date().toISOString(),
    amount:25.36
  }
  constructor(private router:Router) { }

  ngOnInit() {
    this.path = "payment"
  }

  goBack(){

  }
  pay(){
    this.router.navigate(['payment/payment-status'])
  }
}
