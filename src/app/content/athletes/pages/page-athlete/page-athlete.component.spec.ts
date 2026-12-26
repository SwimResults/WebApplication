import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PageAthleteComponent} from './page-athlete.component';
import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {ActivatedRoute, provideRouter} from "@angular/router";
import {of} from "rxjs";
import {routes} from "../../../../app.routes";

describe('PageAthleteComponent', () => {
  let component: PageAthleteComponent;
  let fixture: ComponentFixture<PageAthleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
            PageAthleteComponent],
        providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes),
            {provide: ActivatedRoute, useValue: {params: of({entity_id: 'mustermann,max-2005'})}}]
})
    .compileComponents();

    fixture = TestBed.createComponent(PageAthleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    TestBed.inject(HttpTestingController).expectOne(r => r.urlWithParams.includes('alias=mustermann,max&year=2005'));
  });
});
