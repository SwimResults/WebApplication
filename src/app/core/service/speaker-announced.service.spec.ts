import {TestBed} from '@angular/core/testing';
import {SpeakerAnnouncedService, heatKey} from './speaker-announced.service';

describe('SpeakerAnnouncedService', () => {
    let service: SpeakerAnnouncedService;
    const storageKey = SpeakerAnnouncedService.STORAGE_PREFIX + 'TEST1';

    beforeEach(() => {
        localStorage.removeItem(storageKey);
        localStorage.removeItem(SpeakerAnnouncedService.STORAGE_PREFIX + 'TEST2');
        service = TestBed.inject(SpeakerAnnouncedService);
    });

    afterEach(() => localStorage.removeItem(storageKey));

    it('stores announced heats per meeting', () => {
        service.use('TEST1');
        service.toggle(heatKey(3, 2));
        expect(service.isAnnounced('3-2')).toBeTrue();
        expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual(['3-2']);

        service.use('TEST2');
        expect(service.announced().size).toBe(0);

        service.use('TEST1');
        expect(service.isAnnounced('3-2')).toBeTrue();
        service.clear();
        expect(localStorage.getItem(storageKey)).toBeNull();
    });

    it('ignores broken storage content', () => {
        localStorage.setItem(storageKey, '{not json');
        service.use('TEST1');
        expect(service.announced().size).toBe(0);
    });
});
