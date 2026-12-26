import {Component, ChangeDetectionStrategy} from '@angular/core';
import {EventListComponent} from '../../components/event-list/event-list.component';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-page-events',
    templateUrl: './page-events.component.html',
    styleUrls: ['./page-events.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [EventListComponent, TranslatePipe]
})
export class PageEventsComponent {
}
