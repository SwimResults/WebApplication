import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PageTeamsEventComponent} from './page-teams-event.component';

import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {provideRouter} from "@angular/router";
import {routes} from "../../../../app.routes";

describe('PageTeamsEventComponent', () => {
    let component: PageTeamsEventComponent;
    let fixture: ComponentFixture<PageTeamsEventComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                PageTeamsEventComponent],
            providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter(routes)]
        })
            .compileComponents();

        fixture = TestBed.createComponent(PageTeamsEventComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
