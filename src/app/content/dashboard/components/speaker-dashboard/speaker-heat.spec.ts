import {Heat, HeatImpl, MeetingEvent} from '@swimresults/angular';
import {buildSpeakerHeats, findHeatToAnnounce, groupSpeakerHeats} from './speaker-heat';

function heat(event: number, number: number, time: string, finished = false): HeatImpl {
    return new HeatImpl({
        event, number, meeting: 'M', start_estimation: '2026-12-12T' + time + ':00Z',
        finished_at: finished ? '2026-12-12T12:00:00Z' : '0001-01-01T00:00:00Z',
    } as Heat);
}

describe('speaker heats', () => {
    const events = new Map<number, MeetingEvent>([[2, {number: 2} as MeetingEvent]]);
    // event 2 swims before event 1
    const heats = buildSpeakerHeats([
        heat(1, 2, '10:10'), heat(2, 1, '09:00', true), heat(1, 1, '10:00'), heat(2, 2, '09:05'),
    ], events);

    it('orders by estimated start and counts heats per event', () => {
        expect(heats.map(h => h.key)).toEqual(['2-1', '2-2', '1-1', '1-2']);
        expect(heats[0].heatAmount).toBe(2);
        expect(heats[0].finished).toBeTrue();
        expect(heats[1].finished).toBeFalse();
        expect(heats[0].event?.number).toBe(2);
    });

    it('groups consecutive heats by event', () => {
        expect(groupSpeakerHeats(heats).map(g => [g.eventNumber, g.heats.length])).toEqual([[2, 2], [1, 2]]);
    });

    it('announces the first heat after the current one that is not announced', () => {
        expect(findHeatToAnnounce(heats, new Set(), '2-2')?.key).toBe('1-1');
        expect(findHeatToAnnounce(heats, new Set(['1-1']), '2-2')?.key).toBe('1-2');
        expect(findHeatToAnnounce(heats, new Set(['1-1', '1-2']), '2-2')).toBeUndefined();
    });

    it('before the first start, begins with the next heat and skips finished ones', () => {
        expect(findHeatToAnnounce(heats, new Set(), undefined, '2-2')?.key).toBe('2-2');
        expect(findHeatToAnnounce(heats, new Set())?.key).toBe('2-2');
    });
});
