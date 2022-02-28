import { Injectable } from '@angular/core';
import { GlobalsService } from '../globals.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { iProfile, iContracts, iContract, iSkills } from '../responses';
import { IpersonalInformation } from '@pages/profile-edit/personal-info/personal-info.component';
import { PopupHelper } from '@utils/popup-helper';
import { NGXLogger } from 'ngx-logger';

@Injectable({
  providedIn: 'root',
})
export class ApiGatewayService {
  private apiUrl: string;
  private headers: any;
  private options: any;
  public leadId: number = null;

  constructor(
    private popup: PopupHelper,
    private httpClient: HttpClient,
    public globalsService: GlobalsService,
    private logger: NGXLogger
  ) {
    this.apiUrl = globalsService.baseUrl;
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    // console.log(this.globalService.configData.tokenKey)
  }

  /**
   *Http get method that returns a list of contracts
   *Contracts interface to be completed when Gert is done wil the API
   */
  getContracts(): Observable<any> {
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);

    try {
      return this.httpClient.get<any>(this.apiUrl + '/dyn/contracts', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }
  /**
   *Http get method that returns a contract and its details
   *Contracts interface to be completed when Gert is done wil the API
   */
  getContractDetails(contractId: any): Observable<any> {
    try {
      return this.httpClient.get<any>(this.apiUrl + '/dyn/contracts/' + contractId, {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   *Http get method that returns profile description
   *To be continued
   */
  getProfile(): Observable<iProfile> {
    try {
      return this.httpClient.get<iProfile>(this.apiUrl + '/dyn/profile', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   *Http get method that returns a contract and its details
   *Contracts interface to be completed when Gert is done wil the API
   */
  getSkills(): Observable<iSkills> {
    try {
      return this.httpClient.get<iSkills>(this.apiUrl + '/stat/skills', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   *Http get method that returns documents associated to a profile
   */
  getProfileDocTypes(): Observable<any> {
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    try {
      return this.httpClient.get<any>(this.apiUrl + '/stat/profile-doc-types', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  getProfileDocs(docId?: any): Observable<any> {
    let url: string;
    let responseType: any;
    if (docId) {
      url = this.apiUrl + '/stat/profile-docs/' + docId;
      responseType = 'blob';
    } else {
      url = this.apiUrl + '/stat/profile-docs';
      responseType = 'json';
    }

    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    try {
      return this.httpClient.get(url, { headers: this.headers, responseType: responseType });
    } catch (error) {
      throw error;
    }
  }

  getProfilePic(docId?: any): Observable<any> {
    let url: string;
    let responseType: any;

    if (docId) {
      url = this.apiUrl + '/stat/profilepics/' + docId;
      responseType = 'blob';
    } else {
      url = this.apiUrl + '/stat/profilepics';
      responseType = 'blob';
    }

    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    try {
      return this.httpClient.get(url, { headers: this.headers, responseType: responseType });
    } catch (error) {
      throw error;
    }
  }

  getProfileInfo(request: any): Observable<any> {
    if (request) {
      var param: any = {
        requestId: request.profileId,
        referrer: request.referrer,
        referrerId: request.referrerId,
      };
    }

    this.options = {
      headers: {
        'Content-Type': 'application/json',
        'x-access-token': this.globalsService.configData.tokenKey,
      },
      params: param,
    };

    let url: string = this.apiUrl + '/stat/profile';

    this.logger.debug('getProfileInfo', url, this.options);

    try {
      return this.httpClient.get<any>(url, this.options);
    } catch (error) {
      throw error;
    }
  }

  getCv(request: any): Observable<any> {
    if (request) {
      var param: any = {
        requestId: request.profileId,
        referrer: request.referrer,
        referrerId: request.referrerId,
      };
    }

    this.options = {
      headers: {
        'Content-Type': 'application/json',
        'x-access-token': this.globalsService.configData.tokenKey,
      },
      params: param,
    };

    let url: string = this.apiUrl + '/stat/cv';

    this.logger.debug('getCv', url, this.options);

    try {
      return this.httpClient.get<any>(url, this.options);
    } catch (error) {
      throw error;
    }
  }

  postProfileInfo(payLoad): Observable<any> {
    // this.headers = new HttpHeaders();
    // let headers: HttpHeaders = new HttpHeaders();
    // this.headers = headers.append('Accept', 'application/json');
    // this.headers = headers.append('x-access-token', this.globalService.configData.tokenKey);
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'x-access-token': this.globalsService.configData.tokenKey,
      }),
    };
    try {
      return this.httpClient.post<any>(this.apiUrl + '/stat/profile', payLoad, httpOptions);
    } catch (error) {
      throw error;
    }
  }

  getQualifications() {
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    try {
      return this.httpClient.get<any>(this.apiUrl + '/stat/profile/qualifications', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  getExperience() {
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    try {
      return this.httpClient.get<any>(this.apiUrl + '/stat/profile/experience', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  getAffiliations() {
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    try {
      return this.httpClient.get<any>(this.apiUrl + '/stat/profile/affiliations', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   *Http post method that edits or posts a new achievement against a profile  
   @param achievementType type of api call being made, qualifications, affiliations or experience 
   @param payLoad data or payload being passed with the API
   */
  postAchievements(achievementType, payLoad) {
    this.headers = new HttpHeaders();
    let headers: HttpHeaders = new HttpHeaders();
    this.headers = headers.append('Accept', 'application/json');
    this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'x-access-token': this.globalsService.configData.tokenKey,
      }),
    };
    try {
      switch (achievementType) {
        case 'qualifications':
          return this.httpClient.post<any>(this.apiUrl + '/stat/profile/qualifications', payLoad, httpOptions);
        case 'experience':
          return this.httpClient.post<any>(this.apiUrl + '/stat/profile/experience', payLoad, httpOptions);
        case 'affiliations':
          return this.httpClient.post<any>(this.apiUrl + '/stat/profile/affiliations', payLoad, httpOptions);
      }
    } catch (error) {
      throw error;
    }
  }

  getAchievements(): Observable<any[]> {
    try {
      this.headers = new HttpHeaders();
      let headers: HttpHeaders = new HttpHeaders();
      this.headers = headers.append('Accept', 'application/json');
      this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
      let experience = this.httpClient.get<any>(this.apiUrl + '/stat/profile/experience', {
        headers: this.headers,
      });
      let qualifications = this.httpClient.get<any>(this.apiUrl + '/stat/profile/qualifications', {
        headers: this.headers,
      });
      let affiliations = this.httpClient.get<any>(this.apiUrl + '/stat/profile/affiliations', {
        headers: this.headers,
      });
      return forkJoin([experience, affiliations, qualifications]);
    } catch (error) {
      throw error;
    }
  }

  postProfileSkills(payLoad): Observable<any> {
    try {
      const httpOptions = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'x-access-token': this.globalsService.configData.tokenKey,
        }),
      };

      return this.httpClient.post<any>(this.apiUrl + '/stat/profile/skills', payLoad, httpOptions);
    } catch (error) {
      throw error;
    }
  }

  getProfileSkills(): Observable<any> {
    try {
      this.headers = new HttpHeaders();
      let headers: HttpHeaders = new HttpHeaders();
      this.headers = headers.append('Accept', 'application/json');
      this.headers = headers.append('x-access-token', this.globalsService.configData.tokenKey);
      return this.httpClient.get<any>(this.apiUrl + '/stat/profile/skills', {
        headers: this.headers,
      });
    } catch (error) {
      throw error;
    }
  }

  postProfileSupportDocs(payLoad): Promise<any> {
    var data = new FormData();
    data.append('', payLoad);

    return fetch(this.globalsService.baseUrl + '/stat/profile-docs', {
      method: 'POST',
      headers: {
        'x-access-token': this.globalsService.configData.tokenKey,
      },
      body: data,
    })
      .then((res) => res.json())
      .then((data) => {
        data;
        this.popup.showAlert('Profile Documents', 'Files have been uploaded successfully');
      })
      .catch((err) => {
        err;
        //  this.popup.showError("Could not upload files, please try again.")
      });
  }

  geoCodeAddress(physicalAddress): Observable<any> {
    try {
      return this.httpClient.get<any>('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
          address: physicalAddress,
          key: this.globalsService.mapsAPIKey,
        },
      });
    } catch (error) {
      throw error;
    }
    //siteAddress
  }

  postNewLead(addLead: object, addNote?: string){
   // this.logger.log('NOTED: ' + addNote);
    this.httpClient.post(this.globalsService.baseUrl + '/dyn/add-lead', addLead, {headers: {'x-access-token': this.globalsService.configData.tokenKey}}
    ).subscribe(data => {
      //this.logger.log(data);
      let resId:any = data;
     // this.logger.log(data[0].id);
      // this.logger.log(resId);
      // this.logger.log(resId.result.id);
      if(addNote && addNote.length > 0){
        if(this.leadId){
          //this.logger.log('edit',this.leadId,addNote,resId.result.id);
          //this.postLeadNote({'id': this.leadId,'note': addNote,'leadId':this.leadId})
          this.postLeadNote({'note': addNote,'leadId': this.leadId})
        }else {
          this.postLeadNote({'note': addNote,'leadId': resId.result.id})
        }
      }


    }, error => {
      this.logger.log(error);
    });
  }

  postLeadNote(addNote: object){
    this.httpClient.post(this.globalsService.baseUrl + '/dyn/add-lead-note', addNote, {headers: {'x-access-token': this.globalsService.configData.tokenKey}}
    ).subscribe(data => {
      this.logger.log(data);
    }, error => this.logger.log(error));
  }

  getLeads(): Promise<any>{
    return this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/get-leads', 
                                    { headers: { 'x-access-token': this.globalsService.configData.tokenKey } })
                                    .toPromise()
  }
  getLead(id:number): Promise<any>{
    return this.httpClient.get<any>(this.globalsService.baseUrl + `/dyn/get-leads/${id}`, 
                                    { headers: { 'x-access-token': this.globalsService.configData.tokenKey } })
                                    .toPromise()
  }

  getMessages(): Promise<any> {
    let options = {
      headers: {
        "Content-Type": "application/json",
        "x-access-token": this.globalsService.configData.tokenKey
      }}
    return this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/messages', options).toPromise();
  }

  getUsers(): Promise<any>{
    let options = {
      headers: {
        //"Content-Type": "application/json",
        "x-access-token": this.globalsService.configData.tokenKey
      }}
    return this.httpClient.get<any>(this.globalsService.baseUrl + '/dyn/users', options).toPromise();
  }
}
