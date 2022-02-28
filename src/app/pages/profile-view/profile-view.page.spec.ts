import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { ViewProfileReadOnlyPage } from './profile-view.page';

describe('ViewProfileReadOnlyPage', () => {
  let component: ViewProfileReadOnlyPage;
  let fixture: ComponentFixture<ViewProfileReadOnlyPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewProfileReadOnlyPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(ViewProfileReadOnlyPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
