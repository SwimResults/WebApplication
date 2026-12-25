import {ComponentFixture, TestBed} from '@angular/core/testing';

import {EventListComponent} from './event-list.component';

import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";
import {TranslateModule} from "@ngx-translate/core";
import {provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";

describe('EventListComponent', () => {
  let component: EventListComponent;
  let fixture: ComponentFixture<EventListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        TranslateModule.forRoot(), EventListComponent],
        providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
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
});
