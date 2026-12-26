import {DOCUMENT, Injectable, inject} from '@angular/core';
import {TranslateService} from '@ngx-translate/core';

const STORAGE_KEY = 'language';
const DEFAULT_LANGUAGE = 'de';
/** language file → language code for the page; Russian isn't offered, almost nothing is translated */
const LANGUAGES: Record<string, string> = {de: 'de', en: 'en', cs: 'cs', ua: 'uk'};

@Injectable({
    providedIn: 'root'
})
export class LanguageService {
    private translateService = inject(TranslateService);
    private document = inject(DOCUMENT);

    /** uses the language chosen last */
    init() {
        this.use(window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_LANGUAGE);
    }

    change(lang: string) {
        window.localStorage.setItem(STORAGE_KEY, lang);
        this.use(lang);
    }

    private use(lang: string) {
        if (!LANGUAGES[lang]) lang = DEFAULT_LANGUAGE;
        // German is complete; texts missing in another language are shown in English
        this.translateService.setFallbackLang(lang === 'de' ? 'de' : 'en');
        this.translateService.use(lang);
        this.document.documentElement.lang = LANGUAGES[lang];
    }
}
