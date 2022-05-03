import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-member-roles',
  templateUrl: './member-roles.component.html',
  styleUrls: ['./member-roles.component.scss'],
})
export class MemberRolesComponent implements OnInit {
  activateBack:string = 'true' 
  path:string = 'true' 
  constructor() { }

  ngOnInit() {}

}
