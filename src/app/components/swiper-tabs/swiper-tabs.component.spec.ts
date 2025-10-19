import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwiperTabsComponent } from './swiper-tabs.component';

describe('SwiperTabsComponent', () => {
  let component: SwiperTabsComponent;
  let fixture: ComponentFixture<SwiperTabsComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(SwiperTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
