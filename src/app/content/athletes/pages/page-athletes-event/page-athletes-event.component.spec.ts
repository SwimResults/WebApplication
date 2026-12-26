import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PageAthletesEventComponent} from './page-athletes-event.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";

import {OAuthModule} from "angular-oauth2-oidc";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";

describe('PageAthletesEventComponent', () => {
    let component: PageAthletesEventComponent;
    let fixture: ComponentFixture<PageAthletesEventComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                OAuthModule.forRoot(), PageAthletesEventComponent],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(PageAthletesEventComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
