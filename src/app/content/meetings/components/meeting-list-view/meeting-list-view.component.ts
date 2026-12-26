import {Component, ChangeDetectionStrategy} from '@angular/core';
import {MeetingListComponent} from '../meeting-list/meeting-list.component';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-meeting-list-view',
    templateUrl: './meeting-list-view.component.html',
    styleUrls: ['./meeting-list-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MeetingListComponent, TranslatePipe]
})
export class MeetingListViewComponent {

}
