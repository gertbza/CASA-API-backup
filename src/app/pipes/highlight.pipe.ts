import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
	name: 'highlight',
})
export class HighlightPipe implements PipeTransform {
	transform(text: string, search): string {
		if (search && text && typeof text === 'string') {
			let pattern = search.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, '\\$&');
			// this will search for the individual item if split by space (eg  'test search' will search for 'test' and 'search')
			// pattern = pattern
			// 	.split(' ')
			// 	.filter((t) => {
			// 		return t.length > 0;
			// 	})
			// 	.join('|');
			const regex = new RegExp(pattern, 'gi');

			return text.replace(regex, (match) => `<mark>${match}</mark>`);
		} else {
			return text;
		}
	}
}
