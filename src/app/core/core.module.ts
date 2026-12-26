import { NgModule, inject } from '@angular/core';
import {CommonModule} from '@angular/common';
import {provideHttpClient, withInterceptorsFromDi, withXhr} from "@angular/common/http";
import {IsVisibleDirective} from './directive/is-visible.directive';
import {WidgetDirective} from './directive/widget.directive';
import {IsAuthedDirective} from './directive/is-authed.directive';
import {IsAdminDirective} from './directive/is-admin.directive';

@NgModule({
    exports: [
        IsVisibleDirective,
        WidgetDirective,
        IsAuthedDirective,
        IsAdminDirective
    ],
    imports: [
        CommonModule,
        IsVisibleDirective,
        WidgetDirective,
        IsAuthedDirective,
        IsAdminDirective
    ],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi())]
})
export class CoreModule {
  constructor(){
    const core = inject(CoreModule, { optional: true, skipSelf: true });

    if (core) {
      throw new Error("You should import core module only in the root module")
    }
  }
}
