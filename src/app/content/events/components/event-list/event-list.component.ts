import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import {Subscription} from "rxjs";
import {MatIcon} from "@angular/material/icon";
import {isLiveOver, LiveStatusService} from "../../../../core/service/live-status.service";
import {BtnComponent} from '../../../../shared/elements/buttons/btn/btn.component';
import {RouteService} from "../../../../core/service/route.service";
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {EventListPartComponent} from '../event-list-part/event-list-part.component';
import {TranslatePipe} from '@ngx-translate/core';
import {LoadErrorComponent} from '../../../../shared/elements/load-error/load-error.component';
import {MeetingImpl, MeetingPart, EventService, MeetingService, FetchingModel, IncidentImpl, LiveStatusImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-event-list',
    templateUrl: './event-list.component.html',
    styleUrls: ['./event-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BtnComponent, MatIcon, LoadErrorComponent, SpinnerComponent, NoContentComponent, EventListPartComponent, TranslatePipe]
})
export class EventListComponent implements OnDestroy {
    private routeService = inject(RouteService);
    private eventService = inject(EventService);
    private meetingService = inject(MeetingService);
    private liveStatusService = inject(LiveStatusService);

    meeting?: MeetingImpl;
    meetingId?: string;
    meetingSubscription: Subscription;
    meetingIdSubscription: Subscription;
    parts: MeetingPart[] = [];
    fetchingParts: FetchingModel = {fetching: false};
    failed: boolean = false;

    incidents: Map<number, IncidentImpl[]> = new Map<number, IncidentImpl[]>()

    /** the event that is running, or the next one during a break */
    currentEvent?: number;
    running: boolean = false;
    private loadedParts = 0;
    private liveSubscription?: Subscription;

    constructor() {
        this.meetingSubscription = this.routeService.currentMeeting.subscribe(data => {
            this.meeting = new MeetingImpl(data.meeting);
        })
        this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
            this.meetingId = data;
            this.fetchEvents();
            this.fetchIncidents();
            this.watchLiveStatus();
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
        this.loadedParts = 0;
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

    private watchLiveStatus() {
        this.liveSubscription?.unsubscribe();
        this.setCurrentEvent(undefined);
        if (!this.meetingId) return;
        this.liveSubscription = this.liveStatusService.watch(this.meetingId).subscribe(status => this.setCurrentEvent(status));
    }

    private setCurrentEvent(status: LiveStatusImpl | undefined) {
        this.running = status?.type === 'HEAT' && !isLiveOver(status);
        this.currentEvent = undefined;
        if (!status || isLiveOver(status)) return;
        if (this.running) this.currentEvent = status.current?.event;
        else if (status.type === 'BREAK' || status.type === 'DAY_END') this.currentEvent = status.next?.event;
    }

    onPartLoaded() {
        this.loadedParts++;
    }

    /** only when all parts are there: they would move the list while it scrolls */
    canJump(): boolean {
        return !!this.currentEvent && this.loadedParts >= this.parts.length
            && this.parts.some(part => part.events.some(event => event.number === this.currentEvent));
    }

    jumpToCurrentEvent() {
        document.getElementById('event-' + this.currentEvent)?.scrollIntoView({block: 'center'});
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
        this.liveSubscription?.unsubscribe();
    }
}
