import {Component, ChangeDetectionStrategy} from '@angular/core';
import {SettingsViewComponent} from '../../components/settings-view/settings-view.component';

@Component({
    selector: 'sr-page-user-settings',
    templateUrl: './page-user-settings.component.html',
    styleUrls: ['./page-user-settings.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SettingsViewComponent]
})
export class PageUserSettingsComponent {

}
