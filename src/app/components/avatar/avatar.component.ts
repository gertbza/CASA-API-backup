import { Component, Input, OnInit } from '@angular/core';
import { ApiGatewayService } from '@services/content-apis/api-gateway.service';
import { FileService } from '@services/file.service';
import { GlobalsService } from '@services/globals.service';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-avatar',
	templateUrl: './avatar.component.html',
	styleUrls: ['./avatar.component.scss'],
})
export class AvatarComponent implements OnInit {
	dataReady: boolean = false;

	@Input() userId: number = null;
	@Input() firstName: string = 'N';
	@Input() lastName: string = 'N';
	@Input() size: number = 45;
	@Input() round: boolean = true;
	// TODO - implement round/square options

	photoUrl: string = '';
	initials: string = '';
	backgroundColor: string = '#1abc9c';

	defaultColors = [
		'#1abc9c',
		'#3498db',
		'#f1c40f',
		'#8e44ad',
		'#11aabb',
		'#e74c3c',
		'#d35400',
		'#2c3e50',
		'#7f8c8d',
		'#4f0a3f',
		'#228822',
		'#202912',
	];

	constructor(
		private globalsService: GlobalsService,
		private apiGatewayService: ApiGatewayService,
		private logger: LoggerService,
		private fileService: FileService
	) {}

	async ngOnInit() {
		this.logger.debug('avatar.component onInit', this.userId, this.firstName, this.lastName);

		this.setInitials();
		let image: any = this.getImage();
		this.dataReady = true;
	}

	setInitials() {
		if (this.firstName || this.lastName) {
			this.initials = this.firstName.slice(0, 1).toUpperCase() + this.lastName.slice(0, 1).toUpperCase();
		} else {
			this.initials = 'NN';
		}
		this.backgroundColor = this.assignBackgroundColour(this.initials);

		this.logger.debug('avatar.component setInitials', this.initials, this.backgroundColor);
	}

	assignBackgroundColour(input: string) {
		let index: number = input.slice(0, 1).toUpperCase().charCodeAt(0) - 65;
		switch (true) {
			case index >= 0 && index < 12:
				return this.defaultColors[index];
			case index >= 8 && index < 24:
				return this.defaultColors[index - 12];
			default:
				return this.defaultColors[0];
		}
	}

	async getImage() {
		if (this.globalsService.configData.settings.downloadProfilePics && this.userId > 0) {
			try {
				this.photoUrl = await this.fileService.getFile(true, `userAvatar-${this.userId}.jpg`, 'user', this.userId);
				// this.logger.log('avatar image result', this.userId, 'result', result);
				// if (result instanceof Blob) {
					// this.createImageFromBlob(result);
				// }
				// return result;
			} catch (e) {
				this.logger.debug('avatar.component getImage error', e);
			}
		}
	}

	createImageFromBlob(image: Blob) {
		if (image instanceof Blob) {
			let reader = new FileReader();

			reader.addEventListener(
				'load',
				() => {
					this.photoUrl =
						'data:image/jpg;base64' +
						reader.result.toString().substring(reader.result.toString().indexOf(','));
				},
				false
			);

			reader.readAsDataURL(image);
		}
	}
}
