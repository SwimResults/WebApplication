import {ComponentFixture, TestBed} from '@angular/core/testing';

import {NavEventComponent} from './nav-event.component';

import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";

describe('NavEventComponent', () => {
    let component: NavEventComponent;
    let fixture: ComponentFixture<NavEventComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                NavEventComponent],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(NavEventComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
