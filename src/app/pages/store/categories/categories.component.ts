import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { categoriesType } from '@services/store.service';

@Component({
	selector: 'app-categories',
	templateUrl: './categories.component.html',
	styleUrls: ['./categories.component.scss'],
})
export class CategoriesComponent implements OnInit {
	constructor(private popoverController: PopoverController) {}

	categories: categoriesType[] = [];
	addingCategory = '';

	ngOnInit() {}

	ionViewWillEnter() {}

	// limits the number of categories to 10
	categoryLimitReached() {
		return this.categories.length >= 10;
	}

	// checks that all categories have a name
	allCategoriesHaveNames() {
		return this.categories.every((category) => category.name);
	}

	// adds a new category to the list
	addCategory() {
		if (this.addingCategory.length > 0) {
			this.categories.push({ id: null, name: this.addingCategory });
			this.addingCategory = '';
		}
	}

	closePopover() {
		this.popoverController.dismiss();
	}

	save() {
		this.popoverController.dismiss({ updatedCategories: this.categories });
	}
}
