import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.scss'],
})
export class PrivacyPolicyComponent implements OnInit {

  showPrivacy: boolean = false;
  policySelected: boolean = false;
  constructor(
    private logger: LoggerService,
  ) { }

  ngOnInit() {
  }

  showPolicySelection(){
    if(this.showPrivacy == false){
      this.showPrivacy = true;
    }
    else{
      this.showPrivacy = false;
    }
  }

  changePolicySelection(){
    this.logger.log('accepted terms? ',this.policySelected)
    //get up arrow icon and change it
    // var icon = document.getElementsByClassName('iconDiv');
    // this.policySelected ? icon[0].innerHTML= '<ion-icon name="chevron-up-outline" size="1" style="padding-top: 20px;"></ion-icon>' : icon[0].innerHTML = '<ion-icon name="chevron-down-outline" size="1" style="padding-top: 20px;"></ion-icon>';
  }
}
