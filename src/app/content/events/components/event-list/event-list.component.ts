import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import {Subscription} from "rxjs";
import {RouteService} from "../../../../core/service/route.service";
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {EventListPartComponent} from '../event-list-part/event-list-part.component';
import {TranslatePipe} from '@ngx-translate/core';
import {LoadErrorComponent} from '../../../../shared/elements/load-error/load-error.component';
import {MeetingImpl, MeetingPart, EventService, MeetingService, FetchingModel, IncidentImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-event-list',
    templateUrl: './event-list.component.html',
    styleUrls: ['./event-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LoadErrorComponent, SpinnerComponent, NoContentComponent, EventListPartComponent, TranslatePipe]
})
export class EventListComponent implements OnDestroy {
    private routeService = inject(RouteService);
    private eventService = inject(EventService);
    private meetingService = inject(MeetingService);

    meeting?: MeetingImpl;
    meetingId?: string;
    meetingSubscription: Subscription;
    meetingIdSubscription: Subscription;
    parts: MeetingPart[] = [];
    fetchingParts: FetchingModel = {fetching: false};
    failed: boolean = false;

    incidents: Map<number, IncidentImpl[]> = new Map<number, IncidentImpl[]>()

    constructor() {
        this.meetingSubscription = this.routeService.currentMeeting.subscribe(data => {
            this.meeting = new MeetingImpl(data.meeting);
        })
        this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
            this.meetingId = data;
            this.fetchEvents();
            this.fetchIncidents();
        })
    }

    retry() {
        this.fetchEvents();
        this.fetchIncidents();
    }

    fetchEvents() {
        if (!this.meetingId) return;
        this.fetchingParts.fetching = true;
        this.failed = false;
        this.eventService.getCachedEventsAsPartsByMeeting(this.meetingId).subscribe({
            next: data => {
                this.parts = data;
                this.fetchingParts.fetching = false;
            },
            error: _ => {
                this.failed = true;
                this.fetchingParts.fetching = false;
            }
        });
    }

    fetchIncidents() {
        if (!this.meetingId) return;
        this.meetingService.getIncidentsByMeeting(this.meetingId).subscribe({
            next: incidents => {
                this.incidents = new Map<number, IncidentImpl[]>();
                for (const incident of incidents ?? []) {
                    let event = 0;
                    if (incident.prev_event) {
                        event = incident.prev_event;
                    }
                    if (incident.next_event) {
                        event = incident.next_event;
                    }
                    if (!this.incidents.has(event)) {
                        this.incidents.set(event, []);
                    }
                    this.incidents.get(event)?.push(new IncidentImpl(incident));
                }
            },
            error: _ => { /* the list is complete without the breaks */ }
        })
    }

    ngOnDestroy() {
        this.meetingSubscription.unsubscribe();
        this.meetingIdSubscription.unsubscribe();
    }
}
