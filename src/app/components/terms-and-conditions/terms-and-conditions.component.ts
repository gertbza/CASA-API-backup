import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';

@Component({
  selector: 'app-terms-and-conditions',
  templateUrl: './terms-and-conditions.component.html',
  styleUrls: ['./terms-and-conditions.component.scss'],
})
export class TermsAndConditionsComponent implements OnInit {

  showTerm: boolean = false;
  termSelected: boolean = false;
  constructor(
    private logger: LoggerService,
  ) { }

  ngOnInit() {
  }

  changeTerms(){
    if(this.showTerm == false){
      this.showTerm = true;
    }
    else{
      this.showTerm = false;
    }
  }

  termsSelectChanged(){
    this.logger.log('accepted terms? ',this.termSelected)
    //get up arrow icon and change it
    // var icon = document.getElementsByClassName('iconDiv');
    // this.termSelected ? icon[0].innerHTML= '<ion-icon name="chevron-up-outline" size="1" style="padding-top: 20px;"></ion-icon>' : icon[0].innerHTML = '<ion-icon name="chevron-down-outline" size="1" style="padding-top: 20px;"></ion-icon>';
  }

  getArrowName(){
    return this.termSelected ? 'chevron-up-outline' : 'chevron-down-outline';
  }

}
