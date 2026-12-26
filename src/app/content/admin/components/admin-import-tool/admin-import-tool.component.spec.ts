import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AdminImportToolComponent} from './admin-import-tool.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";
import {MatRadioModule} from "@angular/material/radio";
import {MatIconModule} from "@angular/material/icon";
import {ReactiveFormsModule} from "@angular/forms";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';

describe('AdminImportToolComponent', () => {
  let component: AdminImportToolComponent;
  let fixture: ComponentFixture<AdminImportToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        MatRadioModule,
        MatIconModule,
        ReactiveFormsModule, AdminImportToolComponent],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();

    fixture = TestBed.createComponent(AdminImportToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
