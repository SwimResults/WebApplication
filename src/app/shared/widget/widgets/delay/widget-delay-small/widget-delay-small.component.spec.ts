import {ComponentFixture, TestBed} from '@angular/core/testing';

import {WidgetDelaySmallComponent} from './widget-delay-small.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";

import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../../app.routes";

describe('WidgetDelaySmallComponent', () => {
    let component: WidgetDelaySmallComponent;
    let fixture: ComponentFixture<WidgetDelaySmallComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                WidgetDelaySmallComponent],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(WidgetDelaySmallComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
