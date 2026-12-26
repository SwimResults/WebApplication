import {ComponentFixture, TestBed} from '@angular/core/testing';

import {EventViewComponent} from './event-view.component';

import {provideHttpClientTesting} from "@angular/common/http/testing";
import {MatButtonToggleModule} from "@angular/material/button-toggle";
import {MatIconModule} from "@angular/material/icon";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";
import {OAuthModule} from "angular-oauth2-oidc";

describe('EventViewComponent', () => {
    let component: EventViewComponent;
    let fixture: ComponentFixture<EventViewComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MatButtonToggleModule,
                MatIconModule,
                EventViewComponent,
                OAuthModule.forRoot()
            ],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(EventViewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
