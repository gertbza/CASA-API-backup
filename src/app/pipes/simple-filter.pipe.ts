import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'simpleFilter',
})
export class SimpleFilterPipe implements PipeTransform {
	// pass value, search string and included objects from objects in array from the HTML
	// (include objects must be put in a string with each object separated by a comma e.g. 'name,date,email')
	transform(value: any, filterString: string, includeObject: string = '', invertResults: boolean = false): any {
		if (!value) return null;

		if (value.length === 0 || !filterString) {
			return value;
		}

		const resultArray = [];
		let pattern = filterString.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
		// this will search for the individual item if split by space (eg  'test search' will search for 'test' and 'search')
		// pattern = pattern
		// 	.split(' ')
		// 	.filter((t) => {
		// 		return t.length > 0;
		// 	})
		// 	.join('|');
		const regex = new RegExp(pattern, 'gi');
		let containsFilterString = false;

		//loop through the array then the object searching for the string
		for (const item of value) {
			for (let key in item) {
				// checks if an object in is an array
				if (Array.isArray(item[key]) === true) {
					for (const item2 of item[key]) {
						for (let key2 in item2) {
							// searches object for any values that match search string
							if (item2[key2]) {
								if (
									item2[key2].toString().search(regex) !== -1 &&
									includeObject.split(',').indexOf(key2) !== -1
								) {
									containsFilterString = true;
								}
							}
						}
					}
				}

				//looks for type object and if true it then searches that object
				else if (typeof item[key] === 'object') {
					for (let key2 in item[key]) {
						// searches object for any values that match search string
						if (item[key][key2]) {
							if (
								item[key][key2].toString().search(regex) !== -1 &&
								includeObject.split(',').indexOf(key2) !== -1
							) {
								containsFilterString = true;
							}
						}
					}
				} else {
					// searches object for any values that match search string
					if (item[key]) {
						if (item[key].toString().search(regex) !== -1 && includeObject.split(',').indexOf(key) !== -1) {
							containsFilterString = true;
						}
					}
				}
			}
			if (containsFilterString === true && invertResults === false) {
				resultArray.push(item);
			} else if (containsFilterString === false && invertResults === true) {
				resultArray.push(item);
			}
			containsFilterString = false;
		}

		return resultArray;
	}
}
