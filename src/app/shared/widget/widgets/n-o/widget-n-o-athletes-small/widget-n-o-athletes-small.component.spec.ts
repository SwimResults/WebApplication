import {ComponentFixture, TestBed} from '@angular/core/testing';

import {WidgetNOAthletesSmallComponent} from './widget-n-o-athletes-small.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";

import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../../app.routes";

describe('WidgetNOAthletesSmallComponent', () => {
  let component: WidgetNOAthletesSmallComponent;
  let fixture: ComponentFixture<WidgetNOAthletesSmallComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        WidgetNOAthletesSmallComponent],
        providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
})
    .compileComponents();

    fixture = TestBed.createComponent(WidgetNOAthletesSmallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
