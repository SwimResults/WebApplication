import {ComponentFixture, TestBed} from '@angular/core/testing';
import {TranslateModule} from '@ngx-translate/core';
import {LoadErrorComponent} from './load-error.component';

describe('LoadErrorComponent', () => {
    let fixture: ComponentFixture<LoadErrorComponent>;
    let retries: number;

    beforeEach(() => {
        TestBed.configureTestingModule({imports: [TranslateModule.forRoot(), LoadErrorComponent]});
        fixture = TestBed.createComponent(LoadErrorComponent);
        retries = 0;
        fixture.componentInstance.retry.subscribe(() => retries++);
    });

    it('tries again with the button and when the browser is online again', () => {
        fixture.detectChanges();
        fixture.nativeElement.querySelector('button').click();
        expect(retries).toBe(1);
        window.dispatchEvent(new Event('online'));
        expect(retries).toBe(2);
        fixture.destroy();
        window.dispatchEvent(new Event('online'));
        expect(retries).toBe(2);
    });

    it('offers no retry for a page that does not exist', () => {
        fixture.componentInstance.notFound = true;
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('button')).toBeNull();
        window.dispatchEvent(new Event('online'));
        expect(retries).toBe(0);
    });
});
