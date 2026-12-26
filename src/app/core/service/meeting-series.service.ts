import {Injectable, inject} from '@angular/core';
import {Observable, catchError, map, of, shareReplay, throwError} from 'rxjs';
import {MeetingImpl, MeetingService, MeetingStates} from '@swimresults/angular';

/** The meetings of a series ("the same meeting in other years"). The list is loaded once. */
@Injectable({
    providedIn: 'root'
})
export class MeetingSeriesService {
    private meetingService = inject(MeetingService);

    private meetings?: Observable<MeetingImpl[]>;

    /** all public meetings of the series of the given meeting, newest first; empty if there is no other one */
    getSeries(meeting: MeetingImpl): Observable<MeetingImpl[]> {
        const series = meeting.series?._id;
        if (!series || /^0*$/.test(series)) return of([]);
        return this.getMeetings().pipe(
            map(meetings => meetings.filter(m => m.series?._id === series)),
            map(meetings => meetings.some(m => m.meet_id !== meeting.meet_id) ? meetings : []),
            catchError(_ => of([])), // the page works without the other years
        );
    }

    private getMeetings(): Observable<MeetingImpl[]> {
        this.meetings ??= this.meetingService.getMeetings().pipe(
            map(meetings => (meetings ?? []).map(m => new MeetingImpl(m))
                .filter(m => !m.hasState(MeetingStates.HIDDEN) && !m.unpublished)
                .sort((a, b) => b.getStartDate().getTime() - a.getStartDate().getTime())),
            catchError(error => {
                this.meetings = undefined; // try again with the next meeting
                return throwError(() => error);
            }),
            shareReplay(1),
        );
        return this.meetings;
    }
}
