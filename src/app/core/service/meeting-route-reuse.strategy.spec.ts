import {Component} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {provideRouter, RouteReuseStrategy} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {MeetingRouteReuseStrategy} from './meeting-route-reuse.strategy';

@Component({template: ''})
class PageComponent {}

describe('MeetingRouteReuseStrategy', () => {
    it('builds the page again only for another meeting', async () => {
        TestBed.configureTestingModule({providers: [
            provideRouter([{path: 'm/:event', children: [{path: 'athlete/:entity_id', component: PageComponent}]}]),
            {provide: RouteReuseStrategy, useClass: MeetingRouteReuseStrategy}]});
        const harness = await RouterTestingHarness.create();
        const page = await harness.navigateByUrl('/m/A26/athlete/1', PageComponent);
        expect(await harness.navigateByUrl('/m/A26/athlete/2', PageComponent)).toBe(page);
        expect(await harness.navigateByUrl('/m/A25/athlete/2', PageComponent)).not.toBe(page);
    });
});
