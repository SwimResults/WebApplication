import {TestBed} from '@angular/core/testing';
import {provideRouter, Router} from '@angular/router';
import {of} from 'rxjs';
import {MeetingImpl} from '@swimresults/angular';
import {MeetingSeriesService} from '../../../../core/service/meeting-series.service';
import {pageInMeeting, YearSwitchComponent} from './year-switch.component';

describe('YearSwitchComponent', () => {
    const meeting = (year: number) => new MeetingImpl({
        meet_id: 'A' + year, date_start: year + '-12-12T00:00:00Z', date_end: year + '-12-13T00:00:00Z'} as any);

    function create(series: MeetingImpl[]) {
        TestBed.configureTestingModule({
            imports: [YearSwitchComponent],
            providers: [provideRouter([]), {provide: MeetingSeriesService, useValue: {getSeries: () => of(series)}}]
        });
        const fixture = TestBed.createComponent(YearSwitchComponent);
        fixture.componentRef.setInput('meeting', meeting(2026));
        fixture.detectChanges();
        return fixture;
    }

    it('stays on the same page in the other year', () => {
        expect(pageInMeeting('/m/A26/event', 'A25')).toEqual(['/m', 'A25', 'event']);
        expect(pageInMeeting('/m/A26/live?live=1', 'A25')).toEqual(['/m', 'A25', 'live']);
        expect(pageInMeeting('/m/A26/athlete/123', 'A25')).toEqual(['/m', 'A25', 'athlete', '123']);
        expect(pageInMeeting('/m/A26/event/5', 'A25')).toEqual(['/m', 'A25', 'event']);
        expect(pageInMeeting('/m/A26/admin/event', 'A25')).toEqual(['/m', 'A25', 'dashboard']);
        expect(pageInMeeting('/m/A26/speaker', 'A25')).toEqual(['/m', 'A25', 'dashboard']);
    });

    it('is only text without other years', () => {
        const element: HTMLElement = create([]).nativeElement;
        expect(element.querySelector('button')).toBeNull();
        expect(element.textContent?.trim()).toBe('2026');
    });

    it('opens another year, but not the one that is shown', () => {
        const fixture = create([meeting(2026), meeting(2025)]);
        const navigate = spyOn(TestBed.inject(Router), 'navigate');
        fixture.nativeElement.querySelector('button').click();
        fixture.detectChanges();
        const items = document.querySelectorAll<HTMLElement>('.mat-mdc-menu-item');
        expect(items.length).toBe(2);
        items[0].click();
        expect(navigate).not.toHaveBeenCalled();
        items[1].click();
        expect(navigate).toHaveBeenCalledOnceWith(['/m', 'A2025', 'dashboard']);
    });
});
