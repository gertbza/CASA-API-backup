import { Injectable, OnDestroy, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
// import { Observable, throwError } from 'rxjs';
import { catchError, retry, map } from 'rxjs/operators';
import { LoadingController, ToastController } from '@ionic/angular';
import { GlobalsService } from './globals.service';
import { Observable, of } from 'rxjs';
import { NGXLogger } from 'ngx-logger';
import { MessageObj } from '@models/messageObj.model';
import { NewUserObj } from '@models/newUserObj.model';
import { NewMessageObj } from '@models/newMessageObj.model';
import { SubmitRatingsObj } from '@models/submitRatingsObj.model';

// interface messagesResponse {
//   messages: Array<MessageObj>
// }
@Injectable({
  providedIn: 'root'
})
export class RestService implements OnDestroy{
  
  private options: {};
  public loading: any;
  
  constructor(
    private http: HttpClient, 
    private globals: GlobalsService,
    public loadingController: LoadingController,
    public toastController: ToastController,
    private logger: NGXLogger
  ) {

    this.initHeader(this.globals.configData.tokenKey);
    this.globals.globalsChanged.subscribe(() => {
      this.initHeader(this.globals.configData.tokenKey);
    })
    
  }

  initHeader(token:string) {
     this.options = {
      headers: {
        "Content-Type": "application/json",
        "x-access-token": token
      },
    };
    this.logger.debug('initHeader', this.options)
  }

  getData(endPoint: string): Observable<any> {

    const getUrl = this.globals.baseUrl + endPoint;
    this.logger.debug('getData', getUrl, this.options)

    return this.http.get(getUrl, this.options).pipe(
      catchError(this.handleError("getData", "Error"))    // TODO - should this be handled with the http-interceptor?
    );
  }

  sendMessage(newMessage: NewMessageObj) {
    var sendUrl = this.globals.baseUrl + '/dyn/messages';

    return this.http.post(sendUrl, newMessage, this.options);
    // TODO - Error handling - via http-interceptor ????
  }
  
  sendRating(newRatings: SubmitRatingsObj[]): Observable<any> {
    const sendUrl = this.globals.baseUrl + '/dyn/ratings';

    return this.http.post(sendUrl, newRatings, this.options)
      .pipe(
        // map(res => res['response']),
        catchError(this.handleError("getData", "Error"))    // TODO - should this be handled with the http-interceptor?

      );
  }

  // getUsers() {
  //   var requestUrl = this.globals.baseUrl + '/dyn/users';

  //   return this.http.get<UserObj[]>(requestUrl).pipe(
  //     map(res => res['response'])
  //   );
  // }



  // Error handler for response - in order to display no connection icon
  private handleError<T>(operation = "operation", result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);
      this.logger.debug(`${operation} failed: ${error.message}`);
      return of(result as T);
    };
  }

  ngOnDestroy() {
    this.globals.globalsChanged.unsubscribe();
  }
  


}