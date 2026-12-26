import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminHeatToolComponent } from './admin-heat-tool.component';
import { provideHttpClientTesting } from "@angular/common/http/testing";
import {MatIconModule} from "@angular/material/icon";
import {ReactiveFormsModule} from "@angular/forms";
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';

describe('AdminHeatToolComponent', () => {
  let component: AdminHeatToolComponent;
  let fixture: ComponentFixture<AdminHeatToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        MatIconModule,
        ReactiveFormsModule, AdminHeatToolComponent],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();

    fixture = TestBed.createComponent(AdminHeatToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
