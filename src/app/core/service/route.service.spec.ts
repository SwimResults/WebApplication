import {TestBed} from '@angular/core/testing';
import {Component, ChangeDetectionStrategy} from '@angular/core';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {Router, provideRouter} from '@angular/router';
import {RouteService} from './route.service';
import {ReconnectService} from './reconnect.service';

@Component({selector: 'sr-test-page', changeDetection: ChangeDetectionStrategy.Eager,
 template: ''})
class TestPageComponent {}

describe('RouteService', () => {
    it('reports a meeting that cannot be loaded, and reloads the page once when it works again', async () => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideRouter([{path: 'm/:event', component: TestPageComponent}])]
        });
        const service = TestBed.inject(RouteService);
        const http = TestBed.inject(HttpTestingController);
        const reconnect = TestBed.inject(ReconnectService);
        const errors: (string | undefined)[] = [];
        const meetings: (string | undefined)[] = [];
        let reloads = 0;
        service.meetingError.subscribe(e => errors.push(e));
        service.currentMeeting.subscribe(m => meetings.push(m.meeting.meet_id));
        // like the visible error elements: the one of the meeting tries again as well
        reconnect.retry$.subscribe(() => { reloads++; service.retryMeeting(); });

        const meeting = (r: {url: string}) => r.url.endsWith('meeting/meet/T1');
        await TestBed.inject(Router).navigateByUrl('/m/T1');
        http.expectOne(meeting).error(new ProgressEvent('error'));
        expect(errors).toEqual([undefined, 'FAILED']);
        expect(meetings).toEqual([]);

        service.retryMeeting();
        http.expectOne(meeting).flush({meet_id: 'T1'});
        expect(errors).toEqual([undefined, 'FAILED', undefined]);
        expect(meetings).toEqual(['T1']);
        expect(reloads).toBe(1);
        http.expectNone(meeting);
    });
});
