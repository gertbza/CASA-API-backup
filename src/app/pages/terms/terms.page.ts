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

  changeTerms(){
    if(this.showTerm == false){
      this.showTerm = true;
    }
    else{
      this.showTerm = false;
    }
  }

  termsSelectChanged(){
    this.logger.log('accepted terms? ',this.termSelected)
  }

  // async answer(q: number) {
	// 	if (this.res == q) {
	// 		this.in = false;
	// 		await new Promise((f) => setTimeout(f, 1000));
	// 		this.res = 0;
	// 	} else {
	// 		this.in = true;
	// 		this.res = q;
	// 	}
	// }

  answer1(){
    const accordionTitles = document.querySelectorAll(".accordionTitle");
    accordionTitles.forEach((accordionTitle) => {
      accordionTitle.addEventListener("click", () => {
        if (accordionTitle.classList.contains("is-open")) {
          accordionTitle.classList.remove("is-open");
        } else {
          const accordionTitlesWithIsOpen = document.querySelectorAll(".is-open");
          accordionTitlesWithIsOpen.forEach((accordionTitleWithIsOpen) => {
            accordionTitleWithIsOpen.classList.remove("is-open");
          });
          accordionTitle.classList.add("is-open");
        }
      });
    });
  }

}
