import {ComponentFixture, TestBed} from '@angular/core/testing';

import {WidgetFavoritesLargeComponent} from './widget-favorites-large.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";

import {OAuthModule} from "angular-oauth2-oidc";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../../app.routes";

describe('WidgetFavoritesLargeComponent', () => {
    let component: WidgetFavoritesLargeComponent;
    let fixture: ComponentFixture<WidgetFavoritesLargeComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                OAuthModule.forRoot(), WidgetFavoritesLargeComponent],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(WidgetFavoritesLargeComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
