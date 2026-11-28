import {ComponentFixture, TestBed} from '@angular/core/testing';

import {LivetimingComponent} from './livetiming.component';
import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";

import {TranslateModule} from "@ngx-translate/core";
import {provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";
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
});
