import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';
import {IncidentImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-event-incident',
    templateUrl: './event-incident.component.html',
    styleUrl: './event-incident.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class EventIncidentComponent {
    @Input() incident!: IncidentImpl;
}
