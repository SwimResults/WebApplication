import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {EMPTY, Observable, Subscription, map, of, switchMap, timer} from "rxjs";
import {RouteService} from "../../../../core/service/route.service";
import {ActivatedRoute, RouterLink} from "@angular/router";
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {LivetimingHeaderComponent} from './livetiming-header/livetiming-header.component';
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {LivetimingTableComponent} from './livetiming-table/livetiming-table.component';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {LivetimingControlsComponent} from './livetiming-controls/livetiming-controls.component';
import {TranslatePipe} from '@ngx-translate/core';
import {UserDataService} from "../../../../core/service/user-data.service";
import {MatIcon} from "@angular/material/icon";
import {BtnComponent} from "../../../../shared/elements/buttons/btn/btn.component";
import {EventService, HeatService, StartService, Start, StartImpl, MeetingEventLivetiming, MeetingImpl, MeetingStates, StartListTileConfig, Heat, HeatImpl, FetchingModel, AthleteRelation, LiveStatusImpl} from '@swimresults/angular';
import {LiveStatusService, isLiveActive, isLiveOver, pageVisible$} from "../../../../core/service/live-status.service";
import {LoadErrorComponent} from "../../../../shared/elements/load-error/load-error.component";
import {LiveStatusBannerComponent} from "./live-status-banner/live-status-banner.component";

export interface ChangeHeatEvent {
    name: "event" | "heat" | "all" | "nothing";
    next: boolean;
}

export interface LiveSettingsData {
    isLive: boolean;
}

/** a received live status is current for this long; without one the starts are loaded without it */
const STATUS_MAX_AGE = 45_000;
/** starts are loaded this often without a change of the live status: while timing data arrives, otherwise, without a status */
const REFRESH_ACTIVE = 30_000;
const REFRESH_IDLE = 60_000;
const REFRESH_WITHOUT_STATUS = 5_000;

/**
 * Live view. In live mode the starts of the current heat are loaded when the live status changed (other heat, new timing
 * data), and rarely in between. Nothing is loaded while the tab is hidden or when the meeting is over.
 */
@Component({
    selector: 'sr-livetiming',
    templateUrl: './livetiming.component.html',
    styleUrls: ['./livetiming.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LoadErrorComponent, SpinnerComponent, LiveStatusBannerComponent, LivetimingHeaderComponent, PanelComponent, LivetimingTableComponent, NoContentComponent, LivetimingControlsComponent, TranslatePipe, RouterLink, MatIcon, BtnComponent]
})
export class LivetimingComponent implements OnInit, OnDestroy {
    private routeService = inject(RouteService);
    private startService = inject(StartService);
    private heatService = inject(HeatService);
    private eventService = inject(EventService);
    private route = inject(ActivatedRoute);
    private userDataService = inject(UserDataService);
    private liveStatusService = inject(LiveStatusService);


    /** how often it is checked whether the starts have to be loaded again */
    static readonly CHECK_INTERVAL = 3000;

    meetingStates = MeetingStates;

    meeting?: MeetingImpl;
    meetingId?: string;
    meetingSubscription: Subscription;
    meetingIdSubscription: Subscription;
    followingSubscription: Subscription;
    liveStatusSubscription?: Subscription;

    liveStatus?: LiveStatusImpl;

    following: AthleteRelation[] = [];

    currentEvent: number = 1;
    currentHeat: number = 1;

    starts: Start[] = [];
    heat?: HeatImpl;
    event: MeetingEventLivetiming = {} as MeetingEventLivetiming;
    heatAmount: number = 1;
    heatFinished: boolean = false;

    fetchingHeat: FetchingModel = {fetching: false};
    fetchingEvent: FetchingModel = {fetching: false};
    fetchingStarts: FetchingModel = {fetching: false};
    /** the starts couldn't be loaded, the page has nothing to show */
    failed: boolean = false;
    /** the heat was loaded, but has no starts */
    noStarts: boolean = false;

    liveSettingsData: LiveSettingsData = {isLive: true} as LiveSettingsData;

    lanes: number = 1;
    firstLane: number = 1;

    config: StartListTileConfig = {
        showAthlete: true,
        laneAsIcon: true,
        showIcon: true,
        flatStyle: true,
        allLanes: true,
        showResults: true,
        showRegistrationTime: !this.heatFinished,
        showResultTime: this.heatFinished,
        showMostSignificantTime: this.liveSettingsData.isLive
    } as StartListTileConfig;
    private cycleSubscription?: Subscription;
    private lastStatusKey?: string;
    private lastFetchAt: number = 0;
    /** timing data is announced just before it is saved: load once more after a change */
    private fetchAgain: boolean = false;

    constructor() {

        // get heat and event from session storage
        const heat = window.sessionStorage.getItem("livetiming_heat");
        const event = window.sessionStorage.getItem("livetiming_event");
        if (heat) {
            this.currentHeat = Number(heat);
        }
        if (event) {
            this.currentEvent = Number(event);
        }

        const isLive = window.sessionStorage.getItem("livetiming_live") == "1";
        this.liveSettingsData.isLive = isLive;

        this.route.queryParams
            .subscribe(params => {
                    if (params && params['live']) {
                        this.liveSettingsData.isLive = true;
                        window.sessionStorage.setItem("livetiming_live", "1");
                    }
                }
            );

        this.meetingSubscription = this.routeService.currentMeeting.subscribe(data => {
            this.meeting = new MeetingImpl(data.meeting);
            if (this.meeting) {
                if (this.meeting.location && this.meeting.location.lanes && this.meeting.location.first_lane) {
                    this.lanes = this.meeting.location.lanes;
                    this.firstLane = this.meeting.location.first_lane
                }
                this.fetchData();
            }
        })
        this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
            if (data !== this.meetingId) {
                this.liveStatusSubscription?.unsubscribe();
                this.liveStatus = undefined;
                this.lastStatusKey = undefined;
                if (data) {
                    this.liveStatusSubscription = this.liveStatusService.watch(data, true).subscribe(s => this.onLiveStatus(s));
                }
            }
            this.meetingId = data;
        })
        this.followingSubscription = this.userDataService.following.subscribe(data => {
            this.following = data;
        })
    }

    onLiveStatus(status: LiveStatusImpl) {
        this.liveStatus = status;
        const key = [
            status.type, status.current?._id, status.current?.start_at, status.current?.finished_at,
            status.current ? undefined : status.next?._id, status.lastDataAt?.getTime()
        ].join('|');
        const changed = this.lastStatusKey !== undefined && this.lastStatusKey !== key;
        this.lastStatusKey = key;
        if (changed && this.liveSettingsData.isLive) {
            this.fetchData();
            this.fetchAgain = true;
        }
    }

    /** the meeting is over, there is nothing live any more */
    isOver(): boolean {
        return !!this.meeting?.hasStates([MeetingStates.OVER, MeetingStates.ARCHIVED])
            || !!this.liveStatus && isLiveOver(this.liveStatus);
    }

    /** decides whether the starts have to be loaded without a change of the live status */
    checkLiveCycle(now: number = Date.now()) {
        if (this.fetchAgain) {
            this.fetchData();
            this.fetchAgain = false;
            return;
        }
        if (this.isOver()) return;
        const status = this.liveStatus;
        const interval = !status || now - status.fetchedAt.getTime() > STATUS_MAX_AGE ? REFRESH_WITHOUT_STATUS
            : isLiveActive(status) ? REFRESH_ACTIVE : REFRESH_IDLE;
        if (now - this.lastFetchAt >= interval) this.fetchData();
    }

    startLiveCycle() {
        this.stopLiveCycle();
        this.cycleSubscription = pageVisible$.pipe(
            switchMap(visible => visible ? timer(LivetimingComponent.CHECK_INTERVAL, LivetimingComponent.CHECK_INTERVAL) : EMPTY)
        ).subscribe(() => this.checkLiveCycle());
    }

    stopLiveCycle() {
        this.cycleSubscription?.unsubscribe();
        this.fetchAgain = false;
    }

    updateLiveCycle() {
        if (this.liveSettingsData.isLive) {
            this.startLiveCycle()
        } else {
            this.stopLiveCycle()
        }
    }

    ngOnInit() {
        //this.fetchData();
        this.updateLiveCycle()
    }

    ngOnDestroy() {
        this.meetingSubscription.unsubscribe();
        this.meetingIdSubscription.unsubscribe();
        this.followingSubscription.unsubscribe();
        this.liveStatusSubscription?.unsubscribe();
        this.stopLiveCycle()
    }

    fetchData() {
        this.lastFetchAt = Date.now();
        this.fetchHeat();
        this.fetchEvent();
    }

    fetchHeat() {
        if (this.meetingId) {
            this.fetchingHeat.fetching = true;
            if (this.liveSettingsData.isLive) {
                this.startService.getCurrentStarts(this.meetingId).subscribe({
                    next: data => {
                        if (data && data.length > 0) {
                            this.failed = false;
                            this.processStarts(data)
                            this.fetchingHeat.fetching = false;
                        } else {
                            this.fetchFirstHeatStarts();
                        }
                    },
                    // 404 before the first start
                    error: _ => this.fetchFirstHeatStarts()
                })
            } else {
                this.startService.getStartsByMeetingAndEventAndHeat(this.meetingId, this.currentEvent, this.currentHeat).subscribe({
                    next: data => {
                        this.failed = false;
                        this.processStarts(data ?? [])
                        this.fetchingHeat.fetching = false;
                    },
                    error: _ => this.onFetchFailed()
                })
                this.fetchHeatAmount();
            }
        }
    }

    /**
     * Before the first start there is no current heat (current starts answer 404 or are empty): show the meeting's
     * first heat by start_estimation and its starts. The live status sends it as `next`; without a live status,
     * current_next does the same. If neither is known, the last data stays.
     */
    fetchFirstHeatStarts() {
        const meetingId = this.meetingId;
        if (!meetingId) return;

        const status = this.liveStatus?.meeting === meetingId ? this.liveStatus : undefined;
        const heat$: Observable<Heat | undefined> = status
            ? of(status.current ?? status.next)
            : this.heatService.getCurrentAndNextHeat(meetingId).pipe(map(d => d.current ?? d.next));

        heat$.pipe(
            switchMap(heat => heat?.event && heat?.number
                ? this.startService.getStartsByMeetingAndEventAndHeat(meetingId, heat.event, heat.number)
                    .pipe(map(starts => ({heat, starts})))
                : of({heat: undefined, starts: [] as Start[]}))
        ).subscribe({
            next: ({heat, starts}) => {
                this.failed = false;
                if (heat?.event && heat?.number) {
                    this.currentEvent = heat.event;
                    this.currentHeat = heat.number;
                }
                this.processStarts(starts ?? []);
                if (heat && (!starts || starts.length === 0)) {
                    this.heat = new HeatImpl(heat); // first heat without starts yet: still show it
                }
                this.fetchingHeat.fetching = false;
            },
            error: _ => this.onFetchFailed()
        })
    }

    /** Data that is already shown stays; the live status banner tells how old it is. */
    onFetchFailed() {
        this.fetchingHeat.fetching = false;
        this.failed = !this.heat;
    }

    fetchHeatAmount() {
        const status = this.liveStatus;
        if (this.liveSettingsData.isLive && status?.heatCount && status.current?.event === this.currentEvent) {
            this.heatAmount = status.heatCount; // the live status already has it
            return;
        }
        if (this.meetingId) {
            this.fetchingHeat.fetching = true;
            this.heatService.getEventHeatInfo(this.meetingId, this.currentEvent).subscribe({
                next: data => {
                    if (data && data.amount)
                        this.heatAmount = data.amount
                    this.fetchingHeat.fetching = false;
                },
                error: _ => {
                    this.fetchingHeat.fetching = false;
                }
            })
        }
    }

    processStarts(starts: Start[]) {
        this.heatFinished = false;
        this.noStarts = starts.length === 0;
        const st: StartImpl[] = []
        const ls: StartImpl[] = [];

        if (this.meeting && this.meeting.location && this.meeting.location.lanes) {
            this.lanes = this.meeting.location.lanes;
        }

        for (const start of starts) {
            const s = new StartImpl(start)
            if (!this.heatFinished && s.hasResult()) {
                this.heatFinished = true;
            }
            st.push(s);

            if (this.liveSettingsData.isLive) {
                this.currentEvent = s.event;
                this.currentHeat = s.heat_number;
            }
        }

        if (st.length > 0) {
            this.heat = st[0].heat;
        }

        if (this.liveSettingsData.isLive) { // in live mode, set to finished when finished_at is set
            this.heatFinished = (st.length > 0 && st[0].heat.getFinishedAt().getMilliseconds() > 0);
        }

        if (this.liveSettingsData.isLive) {
            this.fetchEvent();
            this.fetchHeatAmount();
        }

        if (st.length > this.lanes) {
            this.lanes = st.length;
        }
        if (st.length > 0 && st[0].lane < this.firstLane) {
            this.firstLane = st[0].lane;
        }

        // create all lanes with empty data
        for (let i = this.firstLane; i < this.lanes + this.firstLane; i++) {
            ls.push({lane: i, emptyLane: true} as StartImpl)
        }

        for (const start of st) {
            ls[start.lane - this.firstLane] = start
            ls[start.lane - this.firstLane].emptyLane = false;
        }

        if (this.heatFinished) {
            ls.sort((a, b) => (a.emptyLane ? 1 : (b.emptyLane ? -1 : (a.getResultMilliseconds() <= 0 ? 1 : (b.getResultMilliseconds() <= 0 ? -1 : a.getResultMilliseconds() - b.getResultMilliseconds())))))
            let j = 1;
            for (const start of ls) {
                start.rank = j++;
            }
        }

        this.config = {
            showAthlete: true,
            showIcon: true,
            laneAsIcon: !this.heatFinished,
            flatStyle: true,
            allLanes: !this.heatFinished,
            showResults: true,
            showRegistrationTime: !this.heatFinished,
            showResultTime: this.heatFinished,
            showMostSignificantTime: this.liveSettingsData.isLive
        } as StartListTileConfig;
        this.starts = ls
    }

    fetchEvent() {
        if (this.event.event?.number === this.currentEvent && this.event.event?.meeting === this.meetingId) return; // already shown
        if (this.meeting && this.meeting.meet_id) {
            this.fetchingEvent.fetching = true;
            this.eventService.getCachedEventByMeetingAndNumberForLivetiming(this.meeting.meet_id, this.currentEvent).subscribe({
                next: data => {
                    if (data) {
                        this.event = data;
                        if (!this.event || !this.event.event || !this.event.event.number) {
                            if (this.event.next_event && this.event.next_event.number) {
                                this.currentEvent = this.event.next_event.number
                                this.fetchData()
                            } else if (this.event.prev_event && this.event.prev_event.number) {
                                this.currentEvent = this.event.prev_event.number
                                this.fetchData()
                            }
                        }
                    }
                    this.fetchingEvent.fetching = false;
                },
                error: _ => {
                    this.fetchingEvent.fetching = false;
                }
            })
        }
    }

    onChangeHeat(ev: ChangeHeatEvent) {
        if (ev.name == "nothing") {
            this.storeCurrentHeat();
            this.updateLiveCycle();
            this.fetchData();
            return;
        } else {
            this.liveSettingsData.isLive = false;
            this.stopLiveCycle()
        }
        if (ev.name == "heat") {
            this.currentHeat += (ev.next ? 1 : -1);
        } else {
            this.currentHeat = 1; // if event change, always go to heat 1
        }

        if (this.currentHeat <= 0) {
            this.prevEvent()
            if (this.meetingId) {
                this.heatService.getEventHeatInfo(this.meetingId, this.currentEvent).subscribe(data => {
                    if (data)
                        this.currentHeat = data.amount ?? 0;
                    this.storeCurrentHeat();
                    this.fetchData()
                })
                return;
            }
        } else if (this.currentHeat > this.heatAmount) {
            this.nextEvent()
            this.currentHeat = 1;
        }

        if (ev.name == "event") {
            if (ev.next) {
                this.nextEvent()
            } else {
                this.prevEvent()
            }
        }

        if (ev.name == "all") {
            if (ev.next) {
                this.currentEvent = 100000;
            } else {
                this.currentEvent = 1;
            }
            this.currentHeat = 1;
        }
        this.storeCurrentHeat();
        this.fetchData();
    }

    storeCurrentHeat() {
        window.sessionStorage.setItem("livetiming_heat", "" + this.currentHeat);
        window.sessionStorage.setItem("livetiming_event", "" + this.currentEvent);
        window.sessionStorage.setItem("livetiming_live", this.liveSettingsData.isLive ? "1" : "0");
    }

    nextEvent() {
        if (this.event.next_event.number) // absent (0) = no next event
            this.currentEvent = this.event.next_event.number;
    }

    prevEvent() {
        if (this.event.prev_event.number) // absent (0) = no previous event
            this.currentEvent = this.event.prev_event.number;
    }


}
