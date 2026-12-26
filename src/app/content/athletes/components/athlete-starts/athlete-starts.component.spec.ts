import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AthleteStartsComponent} from './athlete-starts.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';

describe('AthleteStartsComponent', () => {
  let component: AthleteStartsComponent;
  let fixture: ComponentFixture<AthleteStartsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [AthleteStartsComponent],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();

    fixture = TestBed.createComponent(AthleteStartsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
