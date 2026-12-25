import {Injectable, inject} from '@angular/core';
import {EMPTY, Observable, catchError, defer, distinctUntilChanged, fromEvent, map, repeat, shareReplay, startWith, switchMap, tap, timer} from "rxjs";
import {LiveService, LiveStatusImpl} from '@swimresults/angular';

/** While a meeting is running, timing data is never older than this (longest break). */
const ACTIVE_DATA_AGE = 2 * 60 * 60 * 1000;

/** true while the tab is visible */
export const pageVisible$: Observable<boolean> = defer(() => fromEvent(document, 'visibilitychange').pipe(
    startWith(undefined),
    map(() => document.visibilityState !== 'hidden'),
    distinctUntilChanged(),
));

/** the meeting is over: nothing changes any more */
export function isLiveOver(status: LiveStatusImpl): boolean {
    return status.type === 'END' || status.meetingState === 'OVER' || status.meetingState === 'ARCHIVED';
}

/** timing data arrived in the last two hours */
export function isLiveActive(status: LiveStatusImpl): boolean {
    return !isLiveOver(status) && !!status.lastDataAt
        && status.serverNow().getTime() - status.lastDataAt.getTime() < ACTIVE_DATA_AGE;
}

/**
 * Polls the server-side live status of a meeting. One poll per meeting and speed is shared by all subscribers (live
 * bar, live page). It stops when nobody subscribes and while the tab is hidden. A failed fetch keeps the last status,
 * so "updated at" shows the last successful fetch.
 */
@Injectable({
    providedIn: 'root'
})
export class LiveStatusService {
    private liveService = inject(LiveService);

    static readonly POLL_INTERVAL = 15000;
    /** for the live page, while timing data arrives */
    static readonly FAST_POLL_INTERVAL = 3000;

    private streams = new Map<string, Observable<LiveStatusImpl>>();

    watch(meetingId: string, fast: boolean = false): Observable<LiveStatusImpl> {
        const key = meetingId + (fast ? '/fast' : '');
        let stream = this.streams.get(key);
        if (!stream) {
            let last: LiveStatusImpl | undefined;
            const fetch$ = defer(() => this.liveService.getLiveStatus(meetingId)).pipe(
                map(s => new LiveStatusImpl(s)),
                tap(s => last = s),
                catchError(() => EMPTY),
            );
            stream = pageVisible$.pipe(
                switchMap(visible => visible
                    ? fetch$.pipe(repeat({delay: () => timer(fast && last && isLiveActive(last)
                        ? LiveStatusService.FAST_POLL_INTERVAL : LiveStatusService.POLL_INTERVAL)}))
                    : EMPTY),
                shareReplay({bufferSize: 1, refCount: true}),
            );
            this.streams.set(key, stream);
        }
        return stream;
    }
}
