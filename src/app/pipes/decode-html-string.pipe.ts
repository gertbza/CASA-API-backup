import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'decodeHtmlString'
})
export class DecodeHtmlStringPipe implements PipeTransform {

  transform(value: string) {
    const doc = new DOMParser().parseFromString(value, 'text/html');
    return doc.documentElement.textContent;
}

}
