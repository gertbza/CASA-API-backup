import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { GetPinComponent } from './get-pin.component';

describe('GetPinComponent', () => {
  let component: GetPinComponent;
  let fixture: ComponentFixture<GetPinComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GetPinComponent ],
      imports: [IonicModule.forRoot()]
    }).compileComponents();

    fixture = TestBed.createComponent(GetPinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
