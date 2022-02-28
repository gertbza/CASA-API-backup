import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { GlobalEntryPage } from './global-entry.page';

describe('GlobalEntryPage', () => {
  let component: GlobalEntryPage;
  let fixture: ComponentFixture<GlobalEntryPage>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GlobalEntryPage ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalEntryPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
