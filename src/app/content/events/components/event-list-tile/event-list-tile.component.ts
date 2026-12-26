import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {IconPanelComponent} from '../../../../shared/elements/icon-panel/icon-panel.component';
import {TranslatePipe} from '@ngx-translate/core';
import {MeetingEvent} from '@swimresults/angular';

@Component({
    selector: 'sr-event-list-tile',
    templateUrl: './event-list-tile.component.html',
    styleUrls: ['./event-list-tile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [IconPanelComponent, TranslatePipe]
})
export class EventListTileComponent {
  @Input() event!: MeetingEvent;
}
