import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {TranslateService} from '@ngx-translate/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { StatsParticipantsAgesComponent } from './stats-participants-ages.component';
import { RouteService } from '../../../../core/service/route.service';
import {StartService} from '@swimresults/angular';

describe('StatsParticipantsAgesComponent', () => {
  let component: StatsParticipantsAgesComponent;
  let fixture: ComponentFixture<StatsParticipantsAgesComponent>;
  let startServiceSpy: jasmine.SpyObj<StartService>;
  let translateService: TranslateService;

  beforeEach(async () => {
    startServiceSpy = jasmine.createSpyObj<StartService>('StartService', ['getStartStatsByMeeting']);
    startServiceSpy.getStartStatsByMeeting.and.returnValue(of([
      {year: 2002, genders: [{gender: 'FEMALE', amount: 1}, {gender: 'MALE', amount: 0}]},
      {year: 2001, genders: [{gender: 'FEMALE', amount: 2}, {gender: 'MALE', amount: 3}]}
    ]));

    await TestBed.configureTestingModule({
      imports: [MatProgressBarModule, StatsParticipantsAgesComponent],
      providers: [
        {
          provide: RouteService,
          useValue: {
            currentMeetingId: of('meeting-1')
          }
        },
        {
          provide: StartService,
          useValue: startServiceSpy
        }
      ]
    })
    .compileComponents();

    translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('de', {
      STATS: {
        PARTICIPANTS_AGES: {
          TITLE: 'Teilnehmer nach Jahrgang',
          YEAR: 'Jahrgang',
          PARTICIPANTS: 'Teilnehmer',
          STARTS: 'Starts',
          TOTAL: 'Summe'
        }
      }
    }, true);
    translateService.use('de');

    fixture = TestBed.createComponent(StatsParticipantsAgesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the years in order with their totals', () => {
    const rows = [...fixture.nativeElement.querySelectorAll('tbody tr, tfoot tr')] as HTMLElement[];
    expect(rows.map(row => [...row.children].map(cell => cell.textContent?.trim()))).toEqual([
      ['2001', '2', '3', '5'],
      ['2002', '1', '0', '1'],
      ['Summe', '3', '3', '6'],
    ]);
  });
});
