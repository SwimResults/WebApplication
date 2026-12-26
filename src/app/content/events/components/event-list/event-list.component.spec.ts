import {ComponentFixture, TestBed} from '@angular/core/testing';

import {EventListComponent} from './event-list.component';

import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";
import {Subject} from "rxjs";
import {LiveStatusImpl} from "@swimresults/angular";
import {LiveStatusService} from "../../../../core/service/live-status.service";

describe('EventListComponent', () => {
  let component: EventListComponent;
  let fixture: ComponentFixture<EventListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        EventListComponent],
        providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
})
    .compileComponents();

    fixture = TestBed.createComponent(EventListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows an error instead of loading forever, and loads again with the button', () => {
    const http = TestBed.inject(HttpTestingController);
    component.meetingId = 'T';
    component.fetchEvents();
    http.expectOne(r => r.url.includes('event/meet/T')).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('sr-spinner')).toBeNull();

    fixture.nativeElement.querySelector('sr-load-error button').click();
    const requests = http.match(r => r.url.includes('/meet/T'));
    expect(requests.length).toBe(2); // events and breaks
    for (const request of requests) request.flush([]);
    fixture.detectChanges();
    expect(component.failed).toBeFalse();
    expect(fixture.nativeElement.querySelector('sr-load-error')).toBeNull();
  });

  it('jumps to the running event, or to the next one in a break', () => {
    const live = new Subject<LiveStatusImpl>();
    spyOn(TestBed.inject(LiveStatusService), 'watch').and.returnValue(live);
    component.parts = [{number: 1, events: [{number: 4}, {number: 5}]}] as any;
    component['meetingId'] = 'T';
    component['watchLiveStatus']();
    const status = (type: string, state = 'RUNNING') => live.next(new LiveStatusImpl({
      meeting: 'T', type, meeting_state: state, current: {event: 4, number: 1}, next: {event: 5, number: 1}} as any));

    status('HEAT');
    expect(component.canJump()).toBeFalse(); // the part isn't loaded yet
    component.onPartLoaded();
    expect(component.canJump()).toBeTrue();
    expect([component.currentEvent, component.running]).toEqual([4, true]);
    status('BREAK');
    expect([component.currentEvent, component.running]).toEqual([5, false]);
    status('HEAT', 'OVER');
    expect(component.canJump()).toBeFalse();
  });
});
