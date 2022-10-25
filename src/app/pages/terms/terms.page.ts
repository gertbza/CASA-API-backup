import { Component, OnInit } from '@angular/core';
import { LoggerService } from '@services/logger.service';


@Component({
  selector: 'app-terms',
  templateUrl: './terms.page.html',
  styleUrls: ['./terms.page.scss'],
})
export class TermsPage implements OnInit {

  showTerm: boolean = false;
  termSelected: boolean = false;
  constructor(
    private logger: LoggerService,
  ) { }

  ngOnInit() {
  }
}
