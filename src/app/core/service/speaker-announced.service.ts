import {Injectable, Signal, signal} from '@angular/core';

/** Key of a heat within a meeting, e.g. "12-3" for event 12, heat 3. */
export function heatKey(event: number, heat: number): string {
    return event + '-' + heat;
}

/**
 * Remembers which heats the speaker has announced, per meeting, in the browser's local storage. Nothing goes to the
 * server: the list belongs to this device. Other tabs of the same browser pick up changes through the storage event.
 */
@Injectable({
    providedIn: 'root'
})
export class SpeakerAnnouncedService {
    static readonly STORAGE_PREFIX = 'speaker_announced_';

    private meetingId?: string;
    private readonly keys = signal<ReadonlySet<string>>(new Set());

    /** announced heat keys of the meeting set with {@link use} */
    readonly announced: Signal<ReadonlySet<string>> = this.keys.asReadonly();

    constructor() {
        if (typeof window !== 'undefined') {
            window.addEventListener('storage', e => {
                if (this.meetingId && e.key === this.storageKey(this.meetingId)) this.keys.set(this.load(this.meetingId));
            });
        }
    }

    /** switches to the announced heats of a meeting */
    use(meetingId: string | undefined) {
        this.meetingId = meetingId;
        this.keys.set(meetingId ? this.load(meetingId) : new Set());
    }

    isAnnounced(key: string): boolean {
        return this.keys().has(key);
    }

    set(key: string, announced: boolean) {
        const next = new Set(this.keys());
        if (announced) next.add(key); else next.delete(key);
        this.save(next);
    }

    toggle(key: string) {
        this.set(key, !this.isAnnounced(key));
    }

    /** marks several heats as announced at once */
    addAll(keys: Iterable<string>) {
        const next = new Set(this.keys());
        for (const key of keys) next.add(key);
        if (next.size !== this.keys().size) this.save(next);
    }

    clear() {
        this.save(new Set());
    }

    private save(keys: Set<string>) {
        this.keys.set(keys);
        if (!this.meetingId) return;
        try {
            if (keys.size > 0) localStorage.setItem(this.storageKey(this.meetingId), JSON.stringify([...keys]));
            else localStorage.removeItem(this.storageKey(this.meetingId));
        } catch {
            // storage full or blocked: the list still works for this page view
        }
    }

    private load(meetingId: string): Set<string> {
        try {
            const raw = localStorage.getItem(this.storageKey(meetingId));
            const parsed: unknown = raw ? JSON.parse(raw) : [];
            return new Set(Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : []);
        } catch {
            return new Set();
        }
    }

    private storageKey(meetingId: string): string {
        return SpeakerAnnouncedService.STORAGE_PREFIX + meetingId;
    }
}
