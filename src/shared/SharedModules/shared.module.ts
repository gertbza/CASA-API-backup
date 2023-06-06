import { PopoverComponent } from '@components/popover/popover.component';
import { CanvasPopoverComponent } from '@components/canvas-popover/canvas-popover.component';
import { ImageDisplayComponent } from './../../app/components/image-display/image-display.component';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

import { HttpClientModule } from '@angular/common/http';
import { ExpandableComponent } from '@components/expandable/expandable.component';
import { ToolbarComponent } from '@components/toolbar/toolbar.component';
import { CameraComponent } from '@components/camera/camera.component';
import { ImageCropperModule } from 'ngx-image-cropper';
import { GooglePlacesSearchComponent } from '@components/google-places-search/google-places-search.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GetPinComponent } from '@components/get-pin/get-pin.component';
import { CodeInputModule } from 'angular-code-input';

import { UserBioComponent } from '@components/user-bio/user-bio.component';
import { ImageCropperComponent } from '@components/image-cropper/image-cropper.component';
import { SendMessageComponent } from '@components/send-message/send-message.component';
import { HelpComponent } from '@components/help/help.component';
import { DecodeHtmlStringPipe } from 'app/pipes/decode-html-string.pipe';
import { AvatarComponent } from '@components/avatar/avatar.component';
import { TabBarPopoverComponent } from '@components/tab-bar-popover/tab-bar-popover.component';
import { EventDetailComponent } from '@pages/events/event-detail/event-detail.component';

import { SimpleFilterPipe } from 'app/pipes/simple-filter.pipe';
import { HighlightPipe } from 'app/pipes/highlight.pipe';

import { SuperTabsModule } from '@ionic-super-tabs/angular';
import { ButtonRowComponent } from '@components/button-row/button-row.component';

import { PopoverModalToolbarComponent } from '@components/popover-modal-toolbar/popover-modal-toolbar.component';
import { DateTimeBarComponent } from '@components/date-time-bar/date-time-bar.component';
import { CodeScannerComponent } from '@components/code-scanner/code-scanner.component';
// import { StorageService } from 'app/core/services/storage.service';
import { BarcodeScannerLivestreamModule } from 'ngx-barcode-scanner';
import { InfoBlurbComponent } from '@components/info-blurb/info-blurb.component';
import { CartPopoverComponent } from '@components/cart-popover/cart-popover.component';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import { DisclaimerComponent } from '@components/disclaimer/disclaimer.component';
import { SelectWithSearchItemComponent } from '@components/select-with-search-item/select-with-search-item.component';
import { SelectWithSearchComponent } from '@components/select-with-search/select-with-search.component';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { TermsAndConditionsComponent } from '@components/terms-and-conditions/terms-and-conditions.component';
import { PrivacyPolicyComponent } from '@components/privacy-policy/privacy-policy.component';
import { PaymentOptionsComponent } from '@components/payment-options/payment-options.component';
import { LoadingComponentComponent } from '@components/loading-component/loading-component.component';
import { QuestionPopoverComponent } from '@components/question-popover/question-popover.component';

@NgModule({
    declarations: [
        ToolbarComponent,
        ExpandableComponent,
        CameraComponent,
        SelectWithSearchItemComponent,
        SelectWithSearchComponent,
        GooglePlacesSearchComponent,
        GetPinComponent,
        UserBioComponent,
        ImageCropperComponent,
        SendMessageComponent,
        HelpComponent,
        DecodeHtmlStringPipe,
        AvatarComponent,
        TabBarPopoverComponent,
        HighlightPipe,
        SimpleFilterPipe,
        ImageDisplayComponent,
        ButtonRowComponent,
        CanvasPopoverComponent,
        PopoverModalToolbarComponent,
        DateTimeBarComponent,
        CodeScannerComponent,
        InfoBlurbComponent,
        CartPopoverComponent,
        PopoverComponent,
        DisclaimerComponent,
        EventDetailComponent,
        TermsAndConditionsComponent,
        PrivacyPolicyComponent,
        PaymentOptionsComponent,
        LoadingComponentComponent,
        QuestionPopoverComponent,
    ],
    imports: [
        CommonModule,
        IonicModule,
        HttpClientModule,
        ImageCropperModule,
        FormsModule,
        ReactiveFormsModule,
        CodeInputModule,
        EditorModule,
        BarcodeScannerLivestreamModule,
        EditorModule,
        ScrollingModule,
    ],
    exports: [
        ToolbarComponent,
        ExpandableComponent,
        CameraComponent,
        GooglePlacesSearchComponent,
        GetPinComponent,
        EditorModule,
        SuperTabsModule,
        ButtonRowComponent,
        DecodeHtmlStringPipe,
        AvatarComponent,
        HighlightPipe,
        SimpleFilterPipe,
        ImageDisplayComponent,
        CodeScannerComponent,
        InfoBlurbComponent,
        CartPopoverComponent,
        QuestionPopoverComponent,
        PopoverComponent,
        DisclaimerComponent,
        PopoverModalToolbarComponent,
        SelectWithSearchItemComponent,
        SelectWithSearchComponent,
        TermsAndConditionsComponent,
        PrivacyPolicyComponent,
        PaymentOptionsComponent,
        LoadingComponentComponent,
    ],
    providers: [{ provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' }, DecodeHtmlStringPipe]
})
export class SharedModule {}
