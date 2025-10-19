import { PopoverController } from '@ionic/angular';
import { Component, OnInit } from '@angular/core';
import { categoriesType, StoreService } from '@services/store.service';
import { LoggerService } from '@services/logger.service';
import { PopupHelper } from '@utils/popup-helper';

@Component({
	selector: 'app-categories',
	templateUrl: './categories.component.html',
	styleUrls: ['./categories.component.scss'],
})
export class CategoriesComponent implements OnInit {
	constructor(
		private popoverController: PopoverController,
		private storeService: StoreService,
		private logger: LoggerService,
		private popupHelper: PopupHelper
	) {}

	categories: categoriesType[] = [];
	addingCategory = '';
	dataLoaded: boolean = false;
	editingIndex: number | null = null;
	originalCategoryName: string = '';

	async ngOnInit() {
		this.categories = await this.storeService.getCategories(false);
		this.dataLoaded = true;
	}

	ionViewWillEnter() {}

	// limits the number of categories to 10
	categoryLimitReached(add: number = 0) {
		return this.categories.length >= 10 + add;
	}

	// adds a new category to the list
	async addCategory() {
		// check if it has been added already
		if (this.categories.some((e) => e.name == this.addingCategory)) {
			return this.popupHelper.showToast(`${this.addingCategory} already added.`, 'warning');
		}
		// add category
		let category = await this.storeService.addCategories({ id: null, name: this.addingCategory });
		this.categories.push({ id: category?.id, name: category?.name });
		this.addingCategory = '';
	}

	// start editing a category
	startEditCategory(index: number) {
		this.editingIndex = index;
		this.originalCategoryName = this.categories[index].name;
	}

	// save edited category
	async saveEditCategory(index: number) {
		const category = this.categories[index];
		
		// check if name is empty
		if (!category.name || category.name.trim() === '') {
			this.popupHelper.showToast('Category name cannot be empty', 'warning');
			this.categories[index].name = this.originalCategoryName;
			this.editingIndex = null;
			return;
		}

		// check if name hasn't changed
		if (category.name === this.originalCategoryName) {
			this.editingIndex = null;
			return;
		}

		// check if it already exists (excluding current category)
		if (this.categories.some((e, i) => i !== index && e.name === category.name)) {
			this.popupHelper.showToast(`${category.name} already exists.`, 'warning');
			this.categories[index].name = this.originalCategoryName;
			this.editingIndex = null;
			return;
		}

		// update category
		await this.storeService.updateCategories(category);
		this.editingIndex = null;
	}

	// cancel editing
	cancelEditCategory(index: number) {
		this.categories[index].name = this.originalCategoryName;
		this.editingIndex = null;
	}

	// check if currently editing
	isEditing(index: number): boolean {
		return this.editingIndex === index;
	}

	async removeCategory(index) {
		// check if it must be removed
		if (
			await this.popupHelper.showConfirmReturnTrueFalse(
				'Delete category',
				'Removing a category will unlink all products that are linked to this category.',
				'Accept',
				'Decline'
			)
		) {
			// remove category
			await this.storeService.deleteCategories(this.categories[index]);
			this.categories.splice(index, 1);
		}
	}
	
	closePopover() {
		this.popoverController.dismiss({ updatedCategories: true });
	}
}