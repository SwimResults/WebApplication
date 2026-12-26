import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import {AuthService} from "../../../core/service/auth.service";
import {WidgetInfoTextComponent} from '../widget-info-text/widget-info-text.component';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-widget-login-required',
    templateUrl: './widget-login-required.component.html',
    styleUrls: ['./widget-login-required.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [WidgetInfoTextComponent, TranslatePipe]
})
export class WidgetLoginRequiredComponent {
    private authService = inject(AuthService);

    isAuthed: boolean = false;

    constructor() {
        this.authService.isAuthenticated.subscribe(data => this.isAuthed = data);
    }
}
