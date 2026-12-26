import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {MatIcon} from '@angular/material/icon';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {TranslatePipe} from '@ngx-translate/core';
import {switchMap} from 'rxjs';
import {MeetingImpl} from '@swimresults/angular';
import {MeetingSeriesService} from '../../../../core/service/meeting-series.service';

/** Pages that exist in every meeting. Athletes and teams are the same in all meetings; an event number isn't. */
const PAGES = ['dashboard', 'live', 'event', 'athlete', 'team', 'files', 'stats'];

/** the page of another meeting that matches the given one, e.g. "/m/A26/event/5" → "/m/A25/event" */
export function pageInMeeting(url: string, meetId: string): string[] {
    const [page, id] = url.split(/[?#]/)[0].split('/').slice(3);
    const target = ['/m', meetId, PAGES.includes(page) ? page : 'dashboard'];
    if (id && (page === 'athlete' || page === 'team')) target.push(id);
    return target;
}

/** The year in the title of a meeting. With other years of the series it is a button to open them. */
@Component({
    selector: 'sr-year-switch',
    templateUrl: './year-switch.component.html',
    styleUrl: './year-switch.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatIcon, MatMenu, MatMenuItem, MatMenuTrigger, TranslatePipe]
})
export class YearSwitchComponent {
    private seriesService = inject(MeetingSeriesService);
    private router = inject(Router);

    meeting = input.required<MeetingImpl>();

    year = computed(() => this.meeting().getStartDate().getFullYear());
    others = toSignal(toObservable(this.meeting).pipe(switchMap(m => this.seriesService.getSeries(m))),
        {initialValue: [] as MeetingImpl[]});

    open(meeting: MeetingImpl) {
        if (meeting.meet_id === this.meeting().meet_id) return;
        this.router.navigate(pageInMeeting(this.router.url, meeting.meet_id));
    }
}
