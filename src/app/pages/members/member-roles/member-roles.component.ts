import { Component, OnInit } from '@angular/core';
import { NavParams, PopoverController } from '@ionic/angular';

@Component({
  selector: 'app-member-roles',
  templateUrl: './member-roles.component.html',
  styleUrls: ['./member-roles.component.scss'],
})
export class MemberRolesComponent implements OnInit {
  activateBack = false
  path:string = 'true' 
  memberData:any;
  constructor(private popCtrl: PopoverController,public navParams: NavParams) {
    const key1= this.navParams.get('member');
    this.memberData = key1
   }

  ngOnInit() {
    console.log(this.memberData)
  }
  closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}

  save(sendSave){
    	this.popCtrl.dismiss({ updatedCart: sendSave });
  }

}


