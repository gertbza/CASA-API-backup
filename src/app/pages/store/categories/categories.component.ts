import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { categoriesType, StoreService } from '@services/store.service';
import { LoggerService } from '@services/logger.service';

@Component({
	selector: 'app-categories',
	templateUrl: './categories.component.html',
	styleUrls: ['./categories.component.scss'],
})
export class CategoriesComponent implements OnInit {
	constructor(
		private popoverController: PopoverController,
		private storeService: StoreService,
		private logger: LoggerService
	) {}

	categories: categoriesType[] = [];
	addingCategory = '';
	dataLoaded: boolean = false;

	async ngOnInit() {
		this.categories = await this.storeService.getCategories(false);
		this.dataLoaded = true;
	}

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

	async save() {
		let categoriesOld = await this.storeService.getCategories(false);
		//check for items you will add
		for (const item of this.categories) {
			if (!categoriesOld.some((e) => e.name == item.name)) {
				this.logger.log('adding new category', item);
				await this.storeService.addCategories(item);
			}
		}
		//check for items you will remove
		for (let item of categoriesOld) {
			if (!this.categories.some((e) => e.name == item.name)) {
				this.logger.log('removing category', item);
				item = await this.storeService.deleteCategories(item);
			}
		}

		this.popoverController.dismiss({ updatedCategories: true });
	}
}
