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

    it('marks several heats at once', () => {
        service.use('TEST1');
        service.set('1-1', true);
        service.addAll(['1-1', '1-2', '2-1']);
        expect([...service.announced()].sort()).toEqual(['1-1', '1-2', '2-1']);
        expect(JSON.parse(localStorage.getItem(storageKey)!).length).toBe(3);
    });

        it('ignores broken storage content', () => {
        localStorage.setItem(storageKey, '{not json');
        service.use('TEST1');
        expect(service.announced().size).toBe(0);
    });
});
