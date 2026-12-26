import {ComponentFixture, TestBed} from '@angular/core/testing';

import {AdminNotificationSenderComponent} from './admin-notification-sender.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";
import {MatIconModule} from "@angular/material/icon";
import {ReactiveFormsModule} from "@angular/forms";
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';

describe('AdminNotificationSenderComponent', () => {
  let component: AdminNotificationSenderComponent;
  let fixture: ComponentFixture<AdminNotificationSenderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
        MatIconModule,
        ReactiveFormsModule, AdminNotificationSenderComponent],
    providers: [provideHttpClient(withXhr(), withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();

    fixture = TestBed.createComponent(AdminNotificationSenderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
