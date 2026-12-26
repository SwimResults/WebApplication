import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PageEventComponent} from './page-event.component';

import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";
import {OAuthModule} from "angular-oauth2-oidc";

describe('PageEventComponent', () => {
    let component: PageEventComponent;
    let fixture: ComponentFixture<PageEventComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                PageEventComponent,
                OAuthModule.forRoot()
            ],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(PageEventComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
