import { Component, OnInit } from '@angular/core';
import { HelpdeskService, IQuestionAndAnswer } from '@services/helpdesk.service';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-help',
	templateUrl: './help.page.html',
	styleUrls: ['./help.page.scss'],
})
export class HelpPage implements OnInit {
	public res: number = 0;
	public in: boolean = false;
	public questionsAndAnswers: IQuestionAndAnswer[] = [];

	loadingFAQ: boolean = true;

	constructor(private logger: LoggerService, private helpDeskService: HelpdeskService) {}

	ngOnInit() {}
	async ionViewWillEnter() {
		await this.getFAQs();
	}

	async getFAQs() {
		this.loadingFAQ = true;
		this.questionsAndAnswers = await this.helpDeskService.getFAQs();
		this.logger.log('QAs', this.questionsAndAnswers);
		this.loadingFAQ = false;
	}

	async answer(q: number) {
		if (this.res == q) {
			this.in = false;
			await new Promise((f) => setTimeout(f, 1000));
			this.res = 0;
		} else {
			this.in = true;
			this.res = q;
		}
	}
}
