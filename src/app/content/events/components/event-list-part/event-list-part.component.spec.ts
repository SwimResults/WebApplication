import {ComponentFixture, TestBed} from '@angular/core/testing';

import {EventListPartComponent} from './event-list-part.component';

import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";

describe('EventListPartComponent', () => {
  let component: EventListPartComponent;
  let fixture: ComponentFixture<EventListPartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        EventListPartComponent],
        providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
})
    .compileComponents();

    fixture = TestBed.createComponent(EventListPartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
