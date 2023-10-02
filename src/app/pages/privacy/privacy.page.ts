import { Component, OnInit } from '@angular/core';
import { GlobalsService } from '@services/globals.service';

@Component({
  selector: 'app-privacy',
  templateUrl: './privacy.page.html',
  styleUrls: ['./privacy.page.scss'],
})
export class PrivacyPage implements OnInit {

  constructor(
    public globals: GlobalsService,
  ) { }

  ngOnInit() {
  }

}
