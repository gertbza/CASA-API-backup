import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { GooglePlacesSearchPopoverComponent } from './google-places-search-popover.component';

describe('GooglePlacesSearchPopoverComponent', () => {
  let component: GooglePlacesSearchPopoverComponent;
  let fixture: ComponentFixture<GooglePlacesSearchPopoverComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GooglePlacesSearchPopoverComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(GooglePlacesSearchPopoverComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
