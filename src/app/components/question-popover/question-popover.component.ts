import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { PopoverController } from '@ionic/angular';
import { EventService, getEventQuestions } from '@services/event.service';

@Component({
	selector: 'app-question-popover',
	templateUrl: './question-popover.component.html',
	styleUrls: ['./question-popover.component.scss'],
})
export class QuestionPopoverComponent implements OnInit {
	answerForm: UntypedFormGroup[] = [];
	eventId: number = null;
	questions: getEventQuestions[] = null;
	constructor(
		private eventService: EventService,
		private popoverController: PopoverController,
		private formBuilder: UntypedFormBuilder
	) {}

	async ngOnInit() {
		this.questions = await this.eventService.getEventsQuestion(this.eventId);
		// create answer form
		for (const question of this.questions) {
			this.answerForm.push(
				this.formBuilder.group({
					questionId: [question.id, []],
					submittedAnswer: [null, [Validators.required]],
				})
			);
		}
	}

	async submit() {
		// submit data
		let result = await this.eventService.postMarkQuestion({
			eventId: this.eventId,
			answers: this.answerForm.map((obj) => obj.value),
		});
		// close popover
		this.closePopover(result.passedTest);
	}

	closePopover(passed: boolean = false) {
		this.popoverController.dismiss({ passed });
	}

	disableButton() {
		return this.answerForm.every((obj) => obj.valid);
	}

	// save the correct answer
	checkboxChange(ev, questionIndex: number, answerIndex: number) {
		// if checked
		if (ev) {
			this.answerForm[questionIndex].controls.submittedAnswer.setValue(answerIndex + 1);
		}
		// if unchecked
		else {
			this.answerForm[questionIndex].controls.submittedAnswer.setValue(null);
		}
		// mark as dirty
		this.answerForm[questionIndex].controls.submittedAnswer.markAsDirty();
	}
}
