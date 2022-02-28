import { Component, OnInit } from '@angular/core';
import { ModalController, NavParams, AlertController } from '@ionic/angular';
import { ApiService } from '@services/api.service';
import * as moment from 'moment';

@Component({
  selector: 'app-filter-modal',
  templateUrl: './filter-modal.page.html',
  styleUrls: ['./filter-modal.page.scss'],
})
export class FilterModalPage implements OnInit {

  filter = {
    status: 'None',
    due: 'None',
    dueBy: '',
    dueDays: 'x',
    posted: 'None',
    postedBy: '',
    postedDays: 'x',
    startDate: '',
    signedDate: '',
    location: '',
    skills: [],
    hidden: false,
    booked: false
  }

  errorIcon = false;
  skills: any = [];
  source: string = '';
  slide: string = '';

  constructor(
    public modalController: ModalController, 
    private apiService: ApiService, 
    public navParams: NavParams, 
    public alertCtrl: AlertController
  ) {
    this.source = this.navParams.get('source');
    this.slide = this.navParams.get('slide');
    console.log(this.source)
  }

  ngOnInit() {
    this.getSkills();
  }
 

  getSkills() {
    this.apiService.getData('/stat/skills').subscribe(data => {
      if (data === 'Error') {
        this.errorIcon = true;
      } else {
        this.errorIcon = false;
        const result = data.skills;
        this.skills = Object.values(result.reduce((r, { skillstype: { name: section }, ...skill }) => {
          r[section] = r[section] || { selected: [], expanded: false, section, skills: [] };
          r[section].skills.push({ id: skill.id, name: skill.name, checked: false });
          return r;
        }, {}));
      }
      this.skills[0].expanded = true;
    })
  }

  expandItem(i: any): void {
    if (i.expanded) {
      i.expanded = false;
    } else {
      this.skills.map((listItem: any) => {
        if (i == listItem) {
          listItem.expanded = !listItem.expanded;
        } else {
          listItem.expanded = false;
        }
        return listItem;
      });
    }
  }

  setSkill(section, skill, id, checked) {
    if (checked) {
      for (var i = 0; i < this.skills.length; i++) {
        if (this.skills[i].section === section) {
          this.skills[i].selected.push(skill)
        }
      }
      this.filter.skills.push({ section: section, skill: skill, id: id })
    } else {
      for (var i = 0; i < this.filter.skills.length; i++) {
        if (this.filter.skills[i].id === id) {
          this.filter.skills.splice(i, 1);
        }
      }
      for (var j = 0; j < this.skills.length; j++) {
        if (this.skills[j].section === section) {
          for (var k = 0; k < this.skills[j].selected.length; k++) {
            if (this.skills[j].selected[k] === skill) {
              this.skills[j].selected.splice(k, 1)
            }
          }
        }
      }
    }
  }

  checkSelection(evt, optionValue: string) {
    if (evt.detail.value === 'Next x Days' || evt.detail.value === 'Last x Days') {
      this.presentPrompt(optionValue)
    }
  }

  getAddress(place: object) {  
    this.filter.location = place['formatted_address'];
  }

  async presentPrompt(optionValue) {
    let alert = await this.alertCtrl.create({
      header: 'Enter the Number of Days:',
      backdropDismiss: false,
      inputs: [
        {
          name: 'numDays',
          placeholder: '10',
          type: "number"
        }
      ],
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Ok',
          handler: data => {
            if (optionValue === 'startDate') {
              this.filter.startDate = data.numDays;
            } else if (optionValue === 'signedDate') {
              this.filter.signedDate = data.numDays;
            } else if (optionValue === 'due') {
              this.filter.dueDays = data.numDays;
            } else if (optionValue === 'posted') {
              this.filter.postedDays = data.numDays;
            }
            else
              return false;
          }
        }
      ]
    });
    await alert.present();
  }

  close() {
    this.modalController.dismiss();
  }

  // Filter by Status
  // Filter by Submission Due Date
  // Filter by Date Posted
  // Filter by Skills Required
  // Show / Hide 'Hidden Quotes'
  // Show / Hide Bookmarked Quotes

  filterSearch() {
    // If Due By Filter is today set Due as today's date
    if (this.filter.due === 'Today') {
      this.filter.due = moment(new Date()).format('YYYY-MM-DD');
    }
    // If Due By Filter is tomorrow set Due as tomorrows's date
    if (this.filter.due === 'Tomorrow') {
      this.filter.due = moment(new Date()).add(1, 'day').format('YYYY-MM-DD');
    }
    // If Due By Filter is 'This Week' set Due by as 8 days time date
    if (this.filter.due === 'This Week') {
      this.filter.dueBy = moment(new Date()).add(8, 'days').format('YYYY-MM-DD');
    }
    // If Due By Filter is 'Next x days' set Due by as today + x days time date
    if (this.filter.due === 'Next x Days') {
      this.filter.dueBy = moment(new Date()).add(this.filter.dueDays, 'days').format('YYYY-MM-DD');
    }
    // If Date Posted Filter is 'Today' set Posted to today's date
    if (this.filter.posted === 'Today') {
      this.filter.posted = moment(new Date()).format('YYYY-MM-DD');
    }
    // If posted filter is this week subtract 7 days from today
    if (this.filter.posted === 'This Week') {
      this.filter.postedBy = moment(new Date()).subtract(7, 'days').format('YYYY-MM-DD');
    }
    // If posted Filter is 'last x days' subtract x days from today
    if (this.filter.posted === 'Last x days') {
      this.filter.postedBy = moment(new Date()).add(this.filter.postedDays, 'days').format('YYYY-MM-DD');
    }

    // Filter for Skills
    // Create an array of skills ID's
    // Filter through quotes and match ID's => avoid duplicates

    this.modalController.dismiss(this.filter)

  }

}

