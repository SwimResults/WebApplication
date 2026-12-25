import {fakeAsync, TestBed, tick} from '@angular/core/testing';
import {of, throwError} from 'rxjs';
import {LiveService} from '@swimresults/angular';
import {LiveStatusService} from './live-status.service';

describe('LiveStatusService', () => {
    let requests: number;
    let answer: any;
    let visibility: string;

    function create(): LiveStatusService {
        requests = 0;
        visibility = 'visible';
        spyOnProperty(document, 'visibilityState').and.callFake(() => visibility as DocumentVisibilityState);
        TestBed.configureTestingModule({providers: [{provide: LiveService, useValue: {
            getLiveStatus: () => {
                requests++;
                return answer ? of(answer) : throwError(() => new Error('offline'));
            }
        }}]});
        return TestBed.inject(LiveStatusService);
    }

    const status = (minutesAgo: number, state = 'RUNNING') => ({
        meeting: 'T', type: 'HEAT', meeting_state: state, server_time: new Date().toISOString(),
        last_data_at: new Date(Date.now() - minutesAgo * 60000).toISOString()
    });

    it('asks often only for the live page and while timing data arrives', fakeAsync(() => {
        answer = status(1);
        const service = create();
        const slow = service.watch('T').subscribe();
        tick(14000);
        expect(requests).toBe(1);
        slow.unsubscribe();

        requests = 0;
        const fast = service.watch('T', true).subscribe();
        tick(6100);
        expect(requests).toBe(3);
        answer = status(180);
        tick(3000);
        requests = 0;
        tick(14000);
        expect(requests).toBe(0);
        fast.unsubscribe();
    }));

    it('stops in a hidden tab and asks at once when it is shown again', fakeAsync(() => {
        answer = status(1);
        const service = create();
        const subscription = service.watch('T', true).subscribe();
        visibility = 'hidden';
        document.dispatchEvent(new Event('visibilitychange'));
        requests = 0;
        tick(60000);
        expect(requests).toBe(0);
        visibility = 'visible';
        document.dispatchEvent(new Event('visibilitychange'));
        expect(requests).toBe(1);
        subscription.unsubscribe();
    }));

    it('goes on after a failed request', fakeAsync(() => {
        answer = undefined;
        const service = create();
        let received = 0;
        const subscription = service.watch('T', true).subscribe(() => received++);
        tick(1000);
        expect(received).toBe(0);
        answer = status(1);
        tick(15000);
        expect(received).toBe(1);
        subscription.unsubscribe();
    }));
});
