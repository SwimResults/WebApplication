import {ComponentFixture, TestBed} from '@angular/core/testing';

import {SpeakerDashboardComponent} from './speaker-dashboard.component';

import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from "@angular/common/http";
import {provideHttpClientTesting} from "@angular/common/http/testing";
import {OAuthModule} from "angular-oauth2-oidc";

describe('SpeakerDashboardComponent', () => {
  let component: SpeakerDashboardComponent;
  let fixture: ComponentFixture<SpeakerDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
            SpeakerDashboardComponent,
            OAuthModule.forRoot()
        ],
        providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpeakerDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
