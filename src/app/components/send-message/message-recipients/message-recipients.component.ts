import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';
import { memberObjects, MemberService } from '@services/memeber.service';

@Component({
  selector: 'app-message-recipients',
  templateUrl: './message-recipients.component.html',
  styleUrls: ['./message-recipients.component.scss'],
})
export class MessageRecipientsComponent implements OnInit {

  users: memberObjects[] = [];
  selectedIds: number[] = [];
  fullUsers: memberObjects[] = [];

  constructor(
    private logger: LoggerService,
    private memberService: MemberService
  ) { }

  async ngOnInit() {
    this.users = await this.memberService.getAllMembers();
    this.fullUsers = [...this.users];
  }

  onSelect(id: number){
    //TODO: add selected user and remove unselected from selectedIds list
    if(this.selectedIds.includes(id)){
      this.selectedIds = this.selectedIds.filter(e=> e !== id);
    }
    else{
      this.selectedIds.push(id);
    }
    this.logger.log('selected ids: ', this.selectedIds);
  }

  selectiRecipients(){

  }

  search(event: any){
    this.logger.log('searching: ', event.target.value);
    if(event.target.value === ''){
      this.users = [...this.fullUsers];
      //uncheck checkbox
      event.target.checked = false;
    }
    else{
      this.users = this.fullUsers.filter(e=> e.fname.toLowerCase().includes(event.target.value.toLowerCase()) || e.lname.toLowerCase().includes(event.target.value.toLowerCase()));
      event.target.checked = true;
    }
  }



  // closePopover(){
  //   this.popoverController.dismiss({
  //     'dismissed': true,
  //     'list': this.selectedIds
  //   });
  // }
}
