import {ComponentFixture, TestBed} from '@angular/core/testing';

import {StartListTileComponent} from './start-list-tile.component';
import {provideHttpClientTesting} from "@angular/common/http/testing";
import {provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {provideRouter} from '@angular/router';
import {TranslateModule} from '@ngx-translate/core';
import {of} from 'rxjs';
import {EventService, MeetingEvent, Start, StartListTileConfig} from '@swimresults/angular';

describe('StartListTileComponent', () => {
  let component: StartListTileComponent;
  let fixture: ComponentFixture<StartListTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
        imports: [
            StartListTileComponent
        ],
    providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()]
})
    .compileComponents();

    fixture = TestBed.createComponent(StartListTileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('StartListTileComponent: own style per start', () => {
  const start = {_id: 'a', meeting: 'M26', event: 40, heat_number: 1, lane: 4, athlete: 'x', athlete_name: 'Anna',
    athlete_team: 'y', athlete_team_name: 'SV Test', style: 'BACKSTROKE'} as unknown as Start;

  function create(config: Partial<StartListTileConfig>, own: Partial<Start> = {}) {
    TestBed.configureTestingModule({
      imports: [StartListTileComponent, TranslateModule.forRoot()],
      providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(), provideRouter([]),
        {provide: EventService, useValue: {getCachedEventByMeetingAndNumber: () =>
            of({number: 40, distance: 100, style: {name: 'FREESTYLE'}} as MeetingEvent)}}],
    });
    const f = TestBed.createComponent(StartListTileComponent);
    f.componentInstance.config = config as StartListTileConfig;
    f.componentInstance.start = {...start, ...own} as Start;
    f.detectChanges();
    return f;
  }

  it('shows the start\'s own style instead of the event style', () => {
    const f = create({showStyle: true, showAthlete: true});
    expect(f.componentInstance.styleKey).toBe('BACKSTROKE');
    expect(f.nativeElement.querySelector('.style').textContent).toContain('COMMON.STYLE.BACKSTROKE.NAME');
    expect(f.nativeElement.querySelector('.own-style')).toBeNull();
  });

  it('tags the athlete when the list has no style column', () => {
    const f = create({showAthlete: true});
    expect(f.nativeElement.querySelector('.own-style').textContent).toContain('COMMON.STYLE.BACKSTROKE.NAME');
  });

  it('has no tag without an own style', () => {
    expect(create({showAthlete: true}, {style: undefined}).nativeElement.querySelector('.own-style')).toBeNull();
  });

  it('falls back to the event style', () => {
    const f = create({showStyle: true}, {style: undefined});
    expect(f.componentInstance.styleKey).toBe('FREESTYLE');
  });
});
