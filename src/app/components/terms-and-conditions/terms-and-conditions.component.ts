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
}
