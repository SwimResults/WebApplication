import {Component, ChangeDetectionStrategy} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-widget-coming-soon-medium',
    templateUrl: './widget-coming-soon-medium.component.html',
    styleUrls: ['./widget-coming-soon-medium.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class WidgetComingSoonMediumComponent {

}
