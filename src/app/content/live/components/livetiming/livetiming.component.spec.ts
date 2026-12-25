import {ComponentFixture, TestBed} from '@angular/core/testing';

import {LivetimingComponent} from './livetiming.component';
import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";

import {TranslateModule} from "@ngx-translate/core";
import {provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";
import {LiveStatusImpl} from '@swimresults/angular';
import {OAuthModule} from "angular-oauth2-oidc";

describe('LivetimingComponent', () => {
    let component: LivetimingComponent;
    let fixture: ComponentFixture<LivetimingComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                TranslateModule.forRoot(),
                LivetimingComponent,
                OAuthModule.forRoot()
            ],
            providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(LivetimingComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('shows the first heat when there is no current heat yet (404)', () => {
        const http = TestBed.inject(HttpTestingController);
        component.meetingId = 'IESC26';
        component.liveSettingsData.isLive = true;
        component.liveStatus = undefined;

        component.fetchHeat();

        http.expectOne(r => r.url.endsWith('start/meet/IESC26/current'))
            .flush({message: 'no entry found'}, {status: 404, statusText: 'Not Found'});
        http.expectOne(r => r.url.endsWith('heat/meet/IESC26/current_next')).flush({
            current: null,
            next: {_id: '65090ef59c01934b665a9bd4', meeting: 'IESC26', event: 3, number: 1,
                start_estimation: '2026-12-12T08:00:00Z', start_delay_estimation: '2026-12-12T08:00:00Z',
                start_at: '0001-01-01T00:00:00Z', finished_at: '0001-01-01T00:00:00Z'}
        });
        http.expectOne(r => r.url.endsWith('start/meet/IESC26/event/3/heat/1')).flush([]);

        expect(component.currentEvent).toBe(3);
        expect(component.currentHeat).toBe(1);
        expect(component.heat?.number).toBe(1);
        expect(component.fetchingHeat.fetching).toBeFalse();
    });

    it('loads the starts only when the live status changed, and rarely in between', () => {
        const status = (heat: string, dataSecondsAgo: number, type = 'HEAT') => new LiveStatusImpl({
            meeting: 'T', type, server_time: new Date().toISOString(),
            last_data_at: new Date(1766000000000 - dataSecondsAgo * 1000).toISOString(),
            current: {_id: heat, meeting: 'T', event: 1, number: 1}
        } as any);
        const fetch = spyOn(component, 'fetchData').and.callFake(() => { (component as any).lastFetchAt = Date.now(); });
        component.liveSettingsData.isLive = true;
        jasmine.clock().install();
        jasmine.clock().mockDate(new Date(1766000000000));
        try {
            component.onLiveStatus(status('a', 10));
            component.fetchData();
            fetch.calls.reset();

            component.onLiveStatus(status('a', 10));
            component.checkLiveCycle(Date.now() + 3000);
            expect(fetch).not.toHaveBeenCalled();

            component.onLiveStatus(status('a', 5)); // new timing data
            component.checkLiveCycle(Date.now() + 3000); // once more: the data is saved after it is announced
            component.checkLiveCycle(Date.now() + 6000);
            expect(fetch).toHaveBeenCalledTimes(2);

            component.checkLiveCycle(Date.now() + 31000); // corrections that aren't timing data
            expect(fetch).toHaveBeenCalledTimes(3);
            component.checkLiveCycle(Date.now() + 100000); // no live status any more
            expect(fetch).toHaveBeenCalledTimes(4);

            component.onLiveStatus(status('a', 5, 'END'));
            component.checkLiveCycle(Date.now() + 3000);
            fetch.calls.reset();
            component.checkLiveCycle(Date.now() + 100000);
            expect(fetch).not.toHaveBeenCalled();
        } finally {
            jasmine.clock().uninstall();
        }
    });

    it('offers to try again if the starts cannot be loaded', () => {
        const http = TestBed.inject(HttpTestingController);
        component.meetingId = 'T';
        component.liveSettingsData.isLive = false;
        component.fetchHeat();
        http.expectOne(r => r.url.endsWith('start/meet/T/event/1/heat/1')).error(new ProgressEvent('error'));
        expect(component.failed).toBeTrue();
        component.fetchHeat();
        http.expectOne(r => r.url.endsWith('start/meet/T/event/1/heat/1')).flush([]);
        expect(component.failed).toBeFalse();
        expect(component.noStarts).toBeTrue();
    });
});
