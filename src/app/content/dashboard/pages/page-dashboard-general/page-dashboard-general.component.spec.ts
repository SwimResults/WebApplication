import {ComponentFixture, TestBed} from '@angular/core/testing';

import {PageDashboardGeneralComponent} from './page-dashboard-general.component';

describe('PageDashboardGeneralComponent', () => {
  let component: PageDashboardGeneralComponent;
  let fixture: ComponentFixture<PageDashboardGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
            PageDashboardGeneralComponent
        ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PageDashboardGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
