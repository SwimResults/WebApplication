import {EventListHeatImpl, HeatImpl} from '@swimresults/angular';

const TIME_ZONE = 'Europe/Berlin';

/** ngx-translate language → locale for weekday and month names */
const LOCALES: Record<string, string> = {de: 'de-DE', en: 'en-GB', cs: 'cs-CZ', ua: 'uk-UA', ru: 'ru-RU'};

/** calendar day in Germany as "2026-12-12"; undefined if there is no real date (old meetings only have times, year 0) */
function dayOf(time: string | undefined): string | undefined {
    if (!time || Number(time.slice(0, 4)) <= 1 || isNaN(Date.parse(time))) return undefined;
    return new Intl.DateTimeFormat('en-CA', {timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit'})
        .format(new Date(time));
}

/** false if the start time isn't known: Go's zero time, or midnight (a date without a time) */
export function hasPlannedStart(heat: HeatImpl | undefined): boolean {
    if (!heat?.start_estimation) return false;
    if (!dayOf(heat.start_estimation)) return heat.start_estimation.slice(11, 16) !== '00:00';
    const start = heat.getEstimatedStart();
    return start.getHours() !== 0 || start.getMinutes() !== 0;
}

/** the actual or expected start as "15:05"; undefined if it isn't known */
export function actualStart(heat: HeatImpl | undefined): string | undefined {
    return heat && dayOf(heat.start_delay_estimation) && heat.hasStartDelayEstimationTime()
        ? heat.getStartDelayEstimationTime() : undefined;
}

/**
 * The days of the given events, sorted. Days outside the meeting are wrong data and left out.
 */
export function eventDays(heats: Iterable<EventListHeatImpl>, meetingStart?: string, meetingEnd?: string): string[] {
    const first = dayOf(meetingStart);
    const last = dayOf(meetingEnd) ?? first;
    const days = new Set<string>();
    for (const {first_heat: heat} of heats) {
        const day = dayOf(heat.start_estimation) ?? dayOf(heat.start_delay_estimation);
        if (day && first && last && day >= first && day <= last) days.add(day);
    }
    return [...days].sort();
}

/** "Samstag, 12. Dezember", or first and last day if there are several */
export function formatDays(days: string[], lang: string = 'de'): string {
    if (!days.length) return '';
    const format = new Intl.DateTimeFormat(LOCALES[lang] ?? LOCALES['de'],
        {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'});
    const names = [days[0], days[days.length - 1]].map(day => format.format(new Date(day)));
    return names[0] === names[1] ? names[0] : names.join(' – ');
}
