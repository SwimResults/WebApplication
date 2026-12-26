import {ComponentFixture, TestBed} from '@angular/core/testing';

import {NavDefaultComponent} from './nav-default.component';

import {provideHttpClient, withInterceptorsFromDi, withXhr} from "@angular/common/http";
import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";

describe('NavDefaultComponent', () => {
    let component: NavDefaultComponent;
    let fixture: ComponentFixture<NavDefaultComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                NavDefaultComponent
            ],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(NavDefaultComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
