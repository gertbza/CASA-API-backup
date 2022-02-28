import { Component, OnInit } from '@angular/core';
import { NGXLogger } from 'ngx-logger';

@Component({
  selector: 'app-help',
  templateUrl: './help.page.html',
  styleUrls: ['./help.page.scss'],
})
export class HelpPage implements OnInit {
  public res: number  = 0;
  public in: boolean = false;
  constructor(private logger: NGXLogger) { }

  ngOnInit() {
  }

  async answer(q:number){
    
    if(this.res == q){
      this.in = false;
      await new Promise(f => setTimeout(f, 1000));
      this.res = 0
    } else {
      this.in = true;
      this.res = q;
    }
  }

}
