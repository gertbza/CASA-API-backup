import { Injectable } from '@angular/core';
import { FileTransferObject } from '@ionic-native/file-transfer/ngx';
import { GlobalsService } from '@services/globals.service';

@Injectable({
  providedIn: 'root'
})
export class FileService {

  extToMimes = [
    { ext: 'jpeg', MType: 'image/jpeg' },
    { ext: 'jpg', MType: 'image/jpeg' },
    { ext: 'png', MType: 'image/png' },
    { ext: 'doc', MType: 'application/msword' },
    { ext: 'docx', MType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' },
    { ext: 'xls', MType: 'application/vnd.ms-excel' },
    { ext: 'xlsx', MType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    { ext: 'gif', MType: 'image/gif' },
    { ext: 'pdf', MType: 'application/pdf' }
  ];

  transfer: any;

  constructor(
    private globalsService: GlobalsService
  ) { }

  download(url: string, name: string) { //name : any file name
    // const fileTransfer: FileTransferObject = this.transfer.create();
    // // const url = yourserverul + name;
    // fileTransfer.download(url, this.filePlug.dataDirectory + name).then((entry) => {
    //   this.fileOpener.open(entry.toURL(), this.getMimeByExt(name))
    //     .then(() => console.log('File is opened'))
    //     .catch(e => console.log('Error opening file', e));
    // }, (error) => {
    //   console.log(error);

    // });
  }

  getMimeByExt(name: any) {
    var extention = name.split('.').pop();
    for (let i = 0; i < this.extToMimes.length; i++) {
      const element = this.extToMimes[i];
      if (element.ext == extention) {
        return element.MType;
      }
    }
  }
}
