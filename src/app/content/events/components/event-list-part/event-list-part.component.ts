import { Component, EventEmitter, Input, OnChanges, OnInit, Output, inject, ChangeDetectionStrategy } from '@angular/core';
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {EventIncidentComponent} from '../event-incident/event-incident.component';
import {EventListEventComponent} from '../event-list-event/event-list-event.component';
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {eventDays, formatDays} from '../event-list-times';
import {MeetingPart, EventListHeatImpl, FetchingModel, MeetingImpl, HeatService, IncidentImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-event-list-part',
    templateUrl: './event-list-part.component.html',
    styleUrl: './event-list-part.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, EventIncidentComponent, EventListEventComponent, SpinnerComponent, TranslatePipe]
})
export class EventListPartComponent implements OnChanges, OnInit {
    private heatService = inject(HeatService);
    private translateService = inject(TranslateService);

    @Input() part!: MeetingPart
    @Input() meetingId!: string;
    @Input() meeting!: MeetingImpl;
    @Input() incidents?: Map<number, IncidentImpl[]>;
    /** number of the event that is running now */
    @Input() currentEvent?: number;

    /** the events are shown now */
    @Output() loaded = new EventEmitter<void>();

    days: string[] = [];

    fetchingHeats: FetchingModel = {fetching: false}
    heats: Map<number, EventListHeatImpl> = new Map<number, EventListHeatImpl>()

    ngOnInit() {
        this.fetchHeats();
    }

    /** the meeting can arrive after the events */
    ngOnChanges() {
        this.updateDays();
    }

    private updateDays() {
        this.days = eventDays(this.heats.values(), this.meeting?.date_start, this.meeting?.date_end);
    }

    getDate(): string {
        return formatDays(this.days, this.translateService.currentLang() ?? undefined);
    }

    fetchHeats() {
        if (!this.meetingId) return;
        this.fetchingHeats.fetching = true;
        const events: number[] = [];
        for (const event of this.part.events) {
            events.push(event.number ?? 0);
        }
        this.heatService.getHeatsByMeetingForEventListEvents(this.meetingId, events).subscribe({
            next: data => {
                if (data && data.events && data.events.length > 0) {
                    for (const heatInfo of data.events) {
                        this.heats.set(heatInfo.event_number ?? 0, new EventListHeatImpl(heatInfo));
                    }
                }
                this.updateDays();
                this.fetchingHeats.fetching = false;
                this.loaded.emit();
            },
            error: _ => {
                this.fetchingHeats.fetching = false; // the events are shown without times
                this.loaded.emit();
            }
        })
    }
}
