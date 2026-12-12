import {HeatImpl, MeetingEvent} from '@swimresults/angular';
import {heatKey} from '../../../../core/service/speaker-announced.service';

/** A heat as the speaker view shows it: with its event and the number of heats of that event. */
export interface SpeakerHeat {
    key: string;
    heat: HeatImpl;
    event?: MeetingEvent;
    /** heats of this event */
    heatAmount: number;
    finished: boolean;
}

/** consecutive heats of the same event */
export interface SpeakerEventGroup {
    key: string;
    eventNumber: number;
    event?: MeetingEvent;
    heats: SpeakerHeat[];
}

/** finished_at is "0001-01-01T00:00:00Z" until the heat finishes (Date maps the year 1 to 1901, so read the string) */
export function isHeatFinished(heat: HeatImpl): boolean {
    return !!heat.finished_at && Number(heat.finished_at.slice(0, 4)) > 1;
}

function estimatedStart(heat: HeatImpl): number {
    const t = heat.start_estimation ? heat.getEstimatedStart().getTime() : NaN;
    return isNaN(t) ? Number.MAX_SAFE_INTEGER : t;
}

/** Heats in the order they swim: by estimated start, then event and heat number. */
export function buildSpeakerHeats(heats: HeatImpl[], events: ReadonlyMap<number, MeetingEvent>): SpeakerHeat[] {
    const amounts = new Map<number, number>();
    for (const h of heats) amounts.set(h.event, (amounts.get(h.event) ?? 0) + 1);

    return [...heats]
        .sort((a, b) => estimatedStart(a) - estimatedStart(b) || a.event - b.event || a.number - b.number)
        .map(heat => ({
            key: heatKey(heat.event, heat.number),
            heat,
            event: events.get(heat.event),
            heatAmount: amounts.get(heat.event) ?? 1,
            finished: isHeatFinished(heat),
        }));
}

export function groupSpeakerHeats(heats: SpeakerHeat[]): SpeakerEventGroup[] {
    const groups: SpeakerEventGroup[] = [];
    for (const h of heats) {
        const last = groups[groups.length - 1];
        if (last && last.eventNumber === h.heat.event) {
            last.heats.push(h);
        } else {
            groups.push({key: h.key, eventNumber: h.heat.event, event: h.event, heats: [h]});
        }
    }
    return groups;
}

/**
 * The heat to announce next: the first heat after the current one (or from the next one, before the first start)
 * that is neither announced nor finished.
 */
export function findHeatToAnnounce(heats: SpeakerHeat[], announced: ReadonlySet<string>,
                                   currentKey?: string, nextKey?: string): SpeakerHeat | undefined {
    const current = currentKey ? heats.findIndex(h => h.key === currentKey) : -1;
    const next = nextKey ? heats.findIndex(h => h.key === nextKey) : -1;
    const from = current >= 0 ? current + 1 : Math.max(next, 0);
    return heats.slice(from).find(h => !announced.has(h.key) && !h.finished);
}
