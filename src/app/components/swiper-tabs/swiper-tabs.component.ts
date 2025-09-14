import { CommonModule } from '@angular/common';
import {
	AfterViewInit,
	CUSTOM_ELEMENTS_SCHEMA,
	Component,
	ContentChildren,
	ElementRef,
	Input,
	OnInit,
	QueryList,
	ViewChild,
} from '@angular/core';
import Swiper from 'swiper';
import { TabComponent } from './tab/tab.component';

// import function to register Swiper custom elements
import { register } from 'swiper/element/bundle';
import { Capacitor } from '@capacitor/core';
// import { IonLabel, IonSegment, IonSegmentButton } from '@ionic/angular/standalone';
// register Swiper custom elements
register();

// Demo code
// <app-swiper-tabs [disableSwiping]="true" class="ion-hide-lg-up">
//   <app-tab title="Find a Job">
//     <ng-template [ngTemplateOutlet]="offerLogin"></ng-template>
//     <app-find-a-job></app-find-a-job>
//   </app-tab>
//   <app-tab title="Find Help">
//     <ng-template [ngTemplateOutlet]="offerLogin"></ng-template>
//     <app-find-someone-for-job></app-find-someone-for-job>
//   </app-tab>
// </app-swiper-tabs>

@Component({
	selector: 'app-swiper-tabs',
	templateUrl: './swiper-tabs.component.html',
	styleUrls: ['./swiper-tabs.component.scss'],
	// schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SwiperTabsComponent implements OnInit, AfterViewInit {
	@ContentChildren(TabComponent) tabs: QueryList<TabComponent> | undefined;
	// @ViewChild('swiper') swiperElement: ElementRef<{ swiper: Swiper }> | undefined;
	swiper?: Swiper;
	@Input() selectedTab = 0;
	@Input() showSegmentBar = true;
	@Input() disableSwiping = !(
		'ontouchstart' in window ||
		navigator.maxTouchPoints > 0 ||
		Capacitor.isNativePlatform()
	);

	constructor() {}

	ngOnInit() {}

	ngAfterViewInit() {
		// option to disable swiper
		if (this.swiper) {
			// this.swiper.allowTouchMove = false;
		}
	}

	onSwiperAfterInit(ev: any) {
		this.swiper = ev.detail[0];
		this.selectTab(this.selectedTab);
	}

	onSwiperSlideChange(ev: any) {
		this.selectedTab = ev.detail[0].activeIndex;
	}

	segmentChanged(event: any) {
		this.swiper?.slideTo(event.detail.value);
	}

	selectTab(index: number) {
		this.selectedTab = index;
		this.swiper?.slideTo(index);
	}

	trackByFunction(index: number): number {
		return index;
	}
}
