import { Component, Input, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { AuthService } from '@services/auth.service';

@Component({
	selector: 'app-get-pin',
	templateUrl: './get-pin.component.html',
	styleUrls: ['./get-pin.component.scss'],
})
export class GetPinComponent implements OnInit {
	@Input() idPassport?: string;

	constructor(private popoverController: PopoverController, private authService: AuthService) {}

	ngOnInit() {}

	onCodeChanged(code: string) {}

	// this called only if user entered full code
	async onCodeCompleted(code: string) {
		await this.popoverController.dismiss({ code: code });
	}

	async resendOTP() {
		this.authService.getResetPin(this.idPassport);
	}
}
