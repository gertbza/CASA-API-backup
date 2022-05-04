import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavParams, PopoverController } from '@ionic/angular';
import parsePhoneNumber from 'libphonenumber-js';

@Component({
	selector: 'app-add-member',
	templateUrl: './add-member.component.html',
	styleUrls: ['./add-member.component.scss'],
})
export class AddMemberComponent implements OnInit {
	addMemberForm: FormGroup;
	submitted: boolean = false;
	memberTittles: any;
	isTelValid: boolean = true;

	constructor(private popCtrl: PopoverController, public navParams: NavParams, private formBuilder: FormBuilder) {
		this.initForm();
	}

	ngOnInit() {
		this.checkValue();
	}

	closePopover() {
		this.popCtrl.dismiss({ updatedStatus: false });
	}


	initForm(): void {
		this.addMemberForm = this.formBuilder.group({
			tittle: [
				'',
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			fname: [
				'',
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			surname: [
				'',
				Validators.compose([
					Validators.maxLength(30),
					Validators.pattern('[a-zA-Z0-9 -]*'),
					Validators.required,
				]),
			],
			councilRegNum: ['', Validators.compose([Validators.maxLength(50), Validators.required])],
			mobileNum: ['', Validators.compose([Validators.maxLength(13), Validators.required])],
			email: [
				'',
				Validators.compose([
					Validators.maxLength(50),
					Validators.pattern('[^@ \t\r\n]+@[^@ \t\r\n]+.[^@ \t\r\n]+'),
					Validators.email,
					Validators.required,
				]),
			],
		});

		this.memberTittles = [
			{
				id: 0,
				value: 'Mr',
			},
			{
				id: 1,
				value: 'Mrs',
			},
		];
	}

	validatePhone(): boolean {
		const phoneNumber = parsePhoneNumber(this.addMemberForm.controls['mobileNum'].value, 'ZA');
		if (!phoneNumber.isValid()) return false;

		return true;
	}

	checkValue() {
		this.addMemberForm.valueChanges.subscribe((regData) => {
			if (regData.mobileNum.length > 9) {
				this.isTelValid = this.validatePhone();
			}
			else{
				this.isTelValid = false
			}
		});
	}
 
  
  onAdd() { 
		this.popCtrl.dismiss({ member: this.addMemberForm.value });
	}
}
