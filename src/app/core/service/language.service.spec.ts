import {TestBed} from '@angular/core/testing';
import {TranslateModule, TranslateService} from '@ngx-translate/core';
import {LanguageService} from './language.service';

describe('LanguageService', () => {
    let stored: string | null;

    beforeEach(() => {
        stored = window.localStorage.getItem('language');
        TestBed.configureTestingModule({imports: [TranslateModule.forRoot()]});
    });

    afterEach(() => {
        if (stored === null) window.localStorage.removeItem('language'); else window.localStorage.setItem('language', stored);
        document.documentElement.lang = 'de';
    });

    it('sets the language of the page and falls back to English', () => {
        const service = TestBed.inject(LanguageService);
        const translate = TestBed.inject(TranslateService);
        translate.setTranslation('en', {A: 'english', B: 'english'});
        translate.setTranslation('ua', {A: 'ukrainian'});

        service.change('ua');
        expect(document.documentElement.lang).toBe('uk');
        expect(translate.instant('A')).toBe('ukrainian');
        expect(translate.instant('B')).toBe('english');
        expect(window.localStorage.getItem('language')).toBe('ua');
    });

    it('uses German for an unknown or no longer offered language', () => {
        window.localStorage.setItem('language', 'ru');
        TestBed.inject(LanguageService).init();
        expect(TestBed.inject(TranslateService).currentLang).toBe('de');
        expect(document.documentElement.lang).toBe('de');
    });
});
