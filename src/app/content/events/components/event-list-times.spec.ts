import {EventListHeatImpl, HeatImpl} from '@swimresults/angular';
import {actualStart, eventDays, formatDays, hasPlannedStart} from './event-list-times';

describe('event list times', () => {
    const heat = (start_estimation: string, start_delay_estimation?: string) =>
        new HeatImpl({start_estimation, start_delay_estimation} as any);
    const days = (...heats: HeatImpl[]) => eventDays(
        heats.map(first_heat => ({first_heat} as EventListHeatImpl)), '2026-12-12T00:00:00Z', '2026-12-13T00:00:00Z');

    it('knows start times that are not set', () => {
        expect(hasPlannedStart(undefined)).toBeFalse();
        expect(hasPlannedStart(heat('0001-01-01T00:00:00Z'))).toBeFalse();
        expect(hasPlannedStart(heat('2026-03-28T23:00:00Z'))).toBeFalse(); // midnight in Germany
        expect(hasPlannedStart(heat('2026-12-12T07:45:00Z'))).toBeTrue();
        expect(hasPlannedStart(heat('0000-01-01T08:45:00Z'))).toBeTrue(); // old meeting, time without a date
    });

    it('still knows the actual start without a planned one', () => {
        expect(actualStart(heat('2026-03-28T23:00:00Z', '2026-03-29T13:05:00Z'))).toBe('15:05');
        expect(actualStart(heat('2026-03-28T23:00:00Z', '0001-01-01T00:00:00Z'))).toBeUndefined();
        expect(actualStart(undefined)).toBeUndefined();
    });

    it('finds the days in German time', () => {
        expect(days(heat('2026-12-12T23:30:00Z'), heat('2026-12-12T07:45:00Z'))).toEqual(['2026-12-12', '2026-12-13']);
        expect(days(heat('0000-01-01T08:45:00Z', '2026-12-13T07:40:57Z'))).toEqual(['2026-12-13']);
    });

    it('leaves out missing dates and dates outside the meeting', () => {
        expect(days(heat('0000-01-01T08:45:00Z', '0001-01-01T00:00:00Z'), heat('2026-12-11T07:30:00Z'))).toEqual([]);
        expect(eventDays([{first_heat: heat('2026-12-12T07:45:00Z')} as EventListHeatImpl])).toEqual([]);
    });

    it('formats one day or first and last day', () => {
        expect(formatDays(['2026-12-12'])).toBe('Samstag, 12. Dezember');
        expect(formatDays(['2026-12-12', '2026-12-13'])).toBe('Samstag, 12. Dezember – Sonntag, 13. Dezember');
        expect(formatDays([])).toBe('');
    });
});
