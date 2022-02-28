import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NGXLogger } from 'ngx-logger';
import { of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiGatewayService } from './content-apis/api-gateway.service';

// Concepts:
// Stores small profile images in database - only small - larger ones can be downloaded as needed
// Selectable number of images
// Counts access requests per image and bumps the least popular one for new requests
// Allow user to set parameters in settings, including to never download (then uses the Avatar initials concept)
// Also consider last accessed????

interface CachedImage {
  url: string;
  blob: Blob;
  count: number;
  lastAccess: string;
  self: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ImageService {

  private _cacheUrls: string[] = [];
  private _cachedImages: CachedImage[] = [];

  constructor(
    private http: HttpClient,
    private _api: ApiGatewayService,
    private logger: NGXLogger

  ) { }

  async getImage(docId?: number): Promise<any> {

    // TODO - Get from file or storage
    await this._api.getProfilePic(docId).subscribe(async res => {

      if (res) {

        let result = await URL.createObjectURL(res);
        this.logger.debug('image.service getImage', result);
        return result;
        // let reader = new FileReader();
        
        // reader.addEventListener("load", () => {
        //   let photo: string = 'data:image/jpg;base64' + reader.result.toString().substring(reader.result.toString().indexOf(','));
        //   this.logger.debug('Toolbar createImageFromBlob', photo)
        //   return photo;
        // }, false);

        // reader.readAsDataURL(res);
      }
    })
  }

  // getImage(url: string) {

  //   const index = this._cachedImages.findIndex(image => image.url === url);
    
  //   if (index > -1) {
  //     const image = this._cachedImages[index];
  //     return of(URL.createObjectURL(image.blob));
  //   }
    
  //   return this.http.get(url, { responseType: 'blob' }).pipe(
  //     tap(blob => this.checkAndCacheImage(url, blob))
  //   );

  // }

  // checkAndCacheImage(url: string, blob: Blob) {
  //   if (this._cacheUrls.indexOf(url) > -1) {
  //     this._cachedImages.push({url, blob});
  //   }
  // }

  // set cacheUrls(urls: string[]) {
  //   this._cacheUrls = [...urls];
  // }

  // get cacheUrls(): string[] {
  //   return this._cacheUrls;
  // }

  // set cachedImages(image: CachedImage) {
  //   this._cachedImages.push(image);
  // }

}
