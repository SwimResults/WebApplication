import {TestBed} from '@angular/core/testing';
import {of, throwError} from 'rxjs';
import {MeetingImpl, MeetingService} from '@swimresults/angular';
import {MeetingSeriesService} from './meeting-series.service';

describe('MeetingSeriesService', () => {
    const meeting = (meet_id: string, series: string, year: number, more = {}) =>
        new MeetingImpl({meet_id, series: {_id: series}, date_start: year + '-12-12T00:00:00Z', state: 'OVER', ...more} as any);
    let requests: number;
    let answer: any;

    function years(m: MeetingImpl): string[] {
        let result: string[] = [];
        TestBed.inject(MeetingSeriesService).getSeries(m).subscribe(list => result = list.map(x => x.meet_id));
        return result;
    }

    beforeEach(() => {
        requests = 0;
        answer = of([meeting('A24', 'a', 2024), meeting('A26', 'a', 2026), meeting('B26', 'b', 2026), meeting('A25', 'a', 2025),
            meeting('A27', 'a', 2027, {state: 'HIDDEN'}), meeting('A28', 'a', 2028, {unpublished: true})]);
        TestBed.configureTestingModule({providers: [{provide: MeetingService, useValue: {getMeetings: () => {
            requests++;
            return answer;
        }}}]});
    });

    it('finds the public meetings of the series, newest first, and loads the list once', () => {
        expect(years(meeting('A25', 'a', 2025))).toEqual(['A26', 'A25', 'A24']);
        expect(years(meeting('B26', 'b', 2026))).toEqual([]);
        expect(requests).toBe(1);
    });

    it('has no other years without a series', () => {
        expect(years(meeting('X', '000000000000000000000000', 2026))).toEqual([]);
        expect(years(new MeetingImpl({meet_id: 'Y'} as any))).toEqual([]);
        expect(requests).toBe(0);
    });

    it('tries again after an error', () => {
        const list = answer;
        answer = throwError(() => new Error('offline'));
        expect(years(meeting('A25', 'a', 2025))).toEqual([]);
        answer = list;
        expect(years(meeting('A25', 'a', 2025)).length).toBe(3);
    });
});
