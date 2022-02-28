import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { GlobalsService } from '../../../services/globals.service'

@Component({
  selector: 'app-global-entry',
  templateUrl: './global-entry.page.html',
  styleUrls: ['./global-entry.page.scss'],
})
export class GlobalEntryPage implements OnInit, OnDestroy {
  globals: GlobalsService;
  private globalsSubs: Subscription;

  selected: string;

  constructor(
    private router: Router, 
    private globService: GlobalsService) { 
    
  }

  ngOnInit() {
    // this.globals = new GlobalsService;
    // this.selected = this.globals.configData.estateName;
  }

  onSubmit() {
    // var menuSearchString = this.globals.configData.estateName;
    // var obj = this.globals.estateList.find(o => o.name === menuSearchString);
    // this.globals.configData.logoLink = obj.logoLink;
    this.globService.updateGlobals(this.globals);    
    this.router.navigate(['']);
  }

  // onEstateSelection() {
  //   this.globals.configData.estateName = this.selected;
  //   var temp=true;
  // }

  ngOnDestroy () {
    this.globalsSubs.unsubscribe();
  }

}
