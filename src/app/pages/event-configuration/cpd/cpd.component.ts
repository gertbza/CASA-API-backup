import { Component, OnInit, Input, SimpleChanges, ViewChild } from '@angular/core';

@Component({
  selector: 'app-cpd',
  templateUrl: './cpd.component.html',
  styleUrls: ['./cpd.component.scss'],
})
export class CpdComponent implements OnInit {
  @Input() reloadPageData: boolean;

  constructor() { }

  ngOnInit() {}

}
