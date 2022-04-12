import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';

@Component({
	selector: 'app-categories',
	templateUrl: './categories.component.html',
	styleUrls: ['./categories.component.scss'],
})
export class CategoriesComponent implements OnInit {
	constructor(private popoverController: PopoverController) {}

	categories = [];
	addingCategory = '';

	ngOnInit() {}

	ionViewWillEnter() {
		this.categories = ['clothing', 'Banners', 'Adverts', 'Accessories', 'Bags'];
	}

	addCategory() {
		if (this.addingCategory.length > 0) {
			this.categories.push(this.addingCategory);
			this.addingCategory = '';
		}
	}

	closePopover() {
		this.popoverController.dismiss();
	}

	save() {
		this.popoverController.dismiss();
	}
}
