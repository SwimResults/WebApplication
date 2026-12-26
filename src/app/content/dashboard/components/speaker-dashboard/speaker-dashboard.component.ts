import {Component, computed, inject, signal, ChangeDetectionStrategy} from '@angular/core';
import {takeUntilDestroyed, toObservable} from '@angular/core/rxjs-interop';
import {EMPTY, Observable, catchError, distinctUntilChanged, map, merge, of, switchMap, timer} from 'rxjs';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {MatIcon} from '@angular/material/icon';
import {
    EventService,
    HeatImpl,
    HeatService,
    LiveStatusImpl,
    MeetingEvent,
    Start,
    StartListTileConfig,
    StartService,
    Widget,
    WidgetContainer
} from '@swimresults/angular';
import {WidgetContainerComponent} from '../../../../shared/widget/widget-container/widget-container.component';
import {LivetimingComponent} from '../../../live/components/livetiming/livetiming.component';
import {StartListComponent} from '../../../starts';
import {BtnComponent} from '../../../../shared/elements/buttons/btn/btn.component';
import {IconBtnComponent} from '../../../../shared/elements/buttons/icon-btn/icon-btn.component';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {RouteService} from '../../../../core/service/route.service';
import {LiveStatusService} from '../../../../core/service/live-status.service';
import {SpeakerAnnouncedService, heatKey} from '../../../../core/service/speaker-announced.service';
import {SpeakerHeatCardComponent} from './speaker-heat-card/speaker-heat-card.component';
import {SpeakerHeatListComponent} from './speaker-heat-list/speaker-heat-list.component';
import {SpeakerHeat, buildSpeakerHeats, findHeatToAnnounce, groupSpeakerHeats} from './speaker-heat';

function widget(content: string, size: string): Widget {
    return {_id: '', content, size} as Widget;
}

/**
 * Speaker view: the current heat, the heat to announce next with its start list, and all heats of the meeting to
 * select from and tick off once announced (kept in this browser). Clock, files, delay and the livetiming stay.
 */
@Component({
    selector: 'sr-speaker-dashboard',
    templateUrl: './speaker-dashboard.component.html',
    styleUrl: './speaker-dashboard.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe, MatIcon, WidgetContainerComponent, LivetimingComponent, StartListComponent, BtnComponent,
        IconBtnComponent, NoContentComponent, SpeakerHeatCardComponent, SpeakerHeatListComponent]
})
export class SpeakerDashboardComponent {
    private routeService = inject(RouteService);
    private liveStatusService = inject(LiveStatusService);
    private heatService = inject(HeatService);
    private eventService = inject(EventService);
    private startService = inject(StartService);
    private translate = inject(TranslateService);
    private announcedService = inject(SpeakerAnnouncedService);

    /** heats and delay estimations change during the meeting */
    static readonly HEATS_REFRESH_INTERVAL = 60000;

    readonly widgetContainers: WidgetContainer[] = [
        {order_position: 1, widgets: [{order_position: 1, widget: widget('clock', 'MEDIUM')}]},
        {order_position: 2, widgets: [
            {order_position: 1, widget: widget('file-announcement', 'SMALL')},
            {order_position: 2, widget: widget('file-start-list', 'SMALL')},
        ]},
        {order_position: 3, widgets: [{order_position: 1, widget: widget('delay', 'SMALL')}]},
    ] as WidgetContainer[];

    readonly startListConfig: StartListTileConfig = {
        showAthlete: true,
        showIcon: true,
        laneAsIcon: true,
        flatStyle: true,
        showRegistrationTime: true,
    } as StartListTileConfig;

    readonly meetingId = signal<string | undefined>(undefined);
    readonly status = signal<LiveStatusImpl | undefined>(undefined);
    private readonly heatData = signal<HeatImpl[]>([]);
    private readonly events = signal<ReadonlyMap<number, MeetingEvent>>(new Map());
    readonly loadingHeats = signal(true);
    /** the last heat request failed; the periodic refresh retries */
    readonly heatsFailed = signal(false);
    /** heat picked by the speaker; without one, the next heat to announce is chosen automatically */
    readonly pickedKey = signal<string | undefined>(undefined);
    readonly starts = signal<Start[]>([]);
    /** key of the heat the starts belong to */
    private readonly startsKey = signal<string | undefined>(undefined);
    /** the last start list request failed */
    readonly startsFailed = signal(false);

    readonly announced = this.announcedService.announced;

    readonly heats = computed(() => buildSpeakerHeats(this.heatData(), this.events()));
    readonly groups = computed(() => groupSpeakerHeats(this.heats()));

    readonly currentKey = computed(() => {
        const c = this.status()?.current;
        return c?.event && c?.number ? heatKey(c.event, c.number) : undefined;
    });
    private readonly nextKey = computed(() => {
        const n = this.status()?.next;
        return n?.event && n?.number ? heatKey(n.event, n.number) : undefined;
    });

    readonly current = computed(() => this.heatByKey(this.currentKey(), this.status()?.current));

    readonly picked = computed(() => this.heats().find(h => h.key === this.pickedKey()));
    readonly announce = computed(() => this.picked()
        ?? findHeatToAnnounce(this.heats(), this.announced(), this.currentKey(), this.nextKey()));
    readonly announceIndex = computed(() => this.heats().findIndex(h => h.key === this.announce()?.key));
    readonly announceIsAnnounced = computed(() => {
        const key = this.announce()?.key;
        return !!key && this.announced().has(key);
    });

    readonly announcedCount = computed(() => this.heats().filter(h => this.announced().has(h.key)).length);
    /** finished heats not ticked yet */
    readonly finishedUnannounced = computed(() => this.heats().filter(h => h.finished && !this.announced().has(h.key)));

    readonly fetchingStarts = computed(() => ({fetching: !!this.announce() && this.startsKey() !== this.announce()?.key}));

    constructor() {
        // the livetiming below follows the current heat unless the speaker switched live off in this tab; it reads
        // the setting when it is created, after this constructor
        if (window.sessionStorage.getItem('livetiming_live') === null) {
            window.sessionStorage.setItem('livetiming_live', '1');
        }

        const meetingId$ = this.routeService.currentMeetingId.pipe(takeUntilDestroyed());
        meetingId$.subscribe(id => {
            this.meetingId.set(id);
            this.announcedService.use(id);
            this.pickedKey.set(undefined);
            this.status.set(undefined);
            this.heatData.set([]);
            this.events.set(new Map());
            this.loadingHeats.set(!!id);
        });

        const status$ = toObservable(this.meetingId).pipe(
            switchMap(id => id ? this.liveStatusService.watch(id) : EMPTY),
            takeUntilDestroyed(),
        );
        status$.subscribe(s => this.status.set(s));

        toObservable(this.meetingId).pipe(
            switchMap(id => id ? this.fetchEvents(id) : EMPTY),
            takeUntilDestroyed(),
        ).subscribe(events => this.events.set(events));

        // reload the heats regularly and whenever the current heat changes
        const currentKey$ = toObservable(this.currentKey).pipe(distinctUntilChanged());
        toObservable(this.meetingId).pipe(
            switchMap(id => !id ? EMPTY : merge(
                timer(0, SpeakerDashboardComponent.HEATS_REFRESH_INTERVAL),
                currentKey$,
            ).pipe(
                switchMap(() => this.heatService.getHeatsByMeeting(id).pipe(catchError(() => {
                    this.loadingHeats.set(false);
                    this.heatsFailed.set(true);
                    return EMPTY;
                }))),
            )),
            takeUntilDestroyed(),
        ).subscribe(heats => {
            this.heatData.set((heats ?? []).map(h => new HeatImpl(h)));
            this.loadingHeats.set(false);
            this.heatsFailed.set(false);
        });

        // start list of the heat to announce; refreshed with the heats, as the line-up may change
        toObservable(computed(() => {
            const h = this.announce();
            return h ? {meeting: this.meetingId(), key: h.key, event: h.heat.event, heat: h.heat.number, data: this.heatData()} : undefined;
        })).pipe(
            switchMap(a => {
                if (!a?.meeting) return of({key: undefined, starts: [] as Start[] | undefined});
                return this.startService.getStartsByMeetingAndEventAndHeat(a.meeting, a.event, a.heat).pipe(
                    map(starts => [...(starts ?? [])].sort((x, y) => (x.lane ?? 0) - (y.lane ?? 0)) as Start[] | undefined),
                    catchError(() => of(undefined)),
                    map(starts => ({key: a.key as string | undefined, starts})),
                );
            }),
            takeUntilDestroyed(),
        ).subscribe(({key, starts}) => {
            // a failed request keeps the starts shown for the same heat
            if (starts) this.starts.set(starts);
            else if (key !== this.startsKey()) this.starts.set([]);
            this.startsFailed.set(!starts);
            this.startsKey.set(key);
        });
    }

    pick(key: string) {
        this.pickedKey.set(key);
    }

    pickRelative(step: number) {
        const heats = this.heats();
        const target = heats[this.announceIndex() + step];
        if (target) this.pickedKey.set(target.key);
    }

    /** back to choosing the next heat automatically */
    pickAutomatically() {
        this.pickedKey.set(undefined);
    }

    toggleAnnounced(key: string) {
        this.announcedService.toggle(key);
    }

    /** marks the heat to announce; a picked heat makes way for the automatic choice */
    toggleAnnounceHeat() {
        const key = this.announce()?.key;
        if (!key) return;
        const wasAnnounced = this.announced().has(key);
        this.announcedService.set(key, !wasAnnounced);
        if (!wasAnnounced) this.pickedKey.set(undefined);
    }

    markFinishedAnnounced() {
        this.announcedService.addAll(this.finishedUnannounced().map(h => h.key));
    }

    resetAnnounced() {
        if (window.confirm(this.translate.instant('SPEAKER.RESET_ANNOUNCED_CONFIRM'))) {
            this.announcedService.clear();
        }
    }

        private heatByKey(key: string | undefined, fallback?: HeatImpl): SpeakerHeat | undefined {
        if (!key) return undefined;
        const found = this.heats().find(h => h.key === key);
        if (found || !fallback) return found;
        return {key, heat: fallback, event: this.events().get(fallback.event), heatAmount: this.status()?.heatCount ?? 1, finished: false};
    }

    private fetchEvents(meetingId: string): Observable<ReadonlyMap<number, MeetingEvent>> {
        return this.eventService.getCachedEventsAsPartsByMeeting(meetingId).pipe(
            map(parts => new Map((parts ?? []).flatMap(p => p.events ?? []).map(e => [e.number, e] as [number, MeetingEvent]))),
            catchError(() => of(new Map<number, MeetingEvent>())),
        );
    }
}
