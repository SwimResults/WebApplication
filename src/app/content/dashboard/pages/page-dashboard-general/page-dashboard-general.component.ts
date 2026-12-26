import {Component, ChangeDetectionStrategy} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-page-dashboard-general',
    templateUrl: './page-dashboard-general.component.html',
    styleUrls: ['./page-dashboard-general.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class PageDashboardGeneralComponent {

}
