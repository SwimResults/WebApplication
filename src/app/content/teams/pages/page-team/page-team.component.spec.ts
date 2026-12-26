import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PageTeamComponent} from './page-team.component';
import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";

import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {ActivatedRoute, provideRouter} from "@angular/router";
import {of} from "rxjs";
import {routes} from "../../../../app.routes";

describe('PageTeamComponent', () => {
  let component: PageTeamComponent;
  let fixture: ComponentFixture<PageTeamComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        PageTeamComponent],
        providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes),
            {provide: ActivatedRoute, useValue: {params: of({entity_id: '0123456789abcdef01234567'})}}]
})
    .compileComponents();

    fixture = TestBed.createComponent(PageTeamComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    TestBed.inject(HttpTestingController).expectOne(r => r.url.endsWith('team/0123456789abcdef01234567'));
  });
});
