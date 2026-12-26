import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {RouteService} from "../../../../core/service/route.service";
import {Subscription} from "rxjs";
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {AthleteProfileIntroComponent} from '../../components';
import {AthleteStartsComponent} from '../../components';
import {TranslatePipe} from "@ngx-translate/core";
import {PanelComponent} from "../../../../shared/elements/panel/panel.component";
import {MatIcon} from "@angular/material/icon";
import {LoadErrorComponent} from '../../../../shared/elements/load-error/load-error.component';
import {isNotFound} from '../../../../core/function/error.functions';
import {Athlete, AthleteService, Meeting, FetchingModel, Certificate} from '@swimresults/angular';

@Component({
    selector: 'sr-page-athlete',
    templateUrl: './page-athlete.component.html',
    styleUrls: ['./page-athlete.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LoadErrorComponent, SpinnerComponent, AthleteProfileIntroComponent, AthleteStartsComponent, TranslatePipe, PanelComponent, MatIcon]
})
export class PageAthleteComponent implements OnInit, OnDestroy {
  private athleteService = inject(AthleteService);
  private activatedRoute = inject(ActivatedRoute);
  private routeService = inject(RouteService);

  meeting: Meeting = {} as Meeting;
  meetingId: string | undefined;
  private meetingSubscription: Subscription;
  private meetingIdSubscription: Subscription;

  athlete: Athlete = {} as Athlete;
  athleteId?: string;
  athleteAlias?: string;
  athleteYear?: number;

  certificates: Certificate[] = [];

  fetchingAthlete: FetchingModel = {fetching: false}
  error?: 'FAILED' | 'NOT_FOUND';


  constructor() {
    this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
      this.meetingId = data;
    })
    this.meetingSubscription = this.routeService.currentMeeting.subscribe(data => {
      this.meeting = data.meeting;
    })
  }

  ngOnDestroy() {
    this.meetingIdSubscription.unsubscribe();
    this.meetingSubscription.unsubscribe();
  }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(s => {
      const s0: string = s["entity_id"];
      if (s0.includes("-")) {
        const s2s = s0.split("-", 2)
        this.athleteAlias = s2s[0];
        this.athleteYear = +s2s[1];
      } else {
        this.athleteId = s0;
      }
      this.fetchAthlete();
    });
  }

  fetchAthlete() {
    const athlete$ = this.athleteId ? this.athleteService.getAthleteById(this.athleteId)
      : this.athleteAlias && this.athleteYear ? this.athleteService.getAthleteByAliasAndYear(this.athleteAlias, this.athleteYear)
      : undefined;
    if (!athlete$) {
      this.error = 'NOT_FOUND';
      return;
    }
    this.fetchingAthlete.fetching = true;
    this.error = undefined;
    athlete$.subscribe({
      next: data => {
        this.athlete = data;
        this.athleteId = data._id;
        this.fetchingAthlete.fetching = false;
        this.fetchCertificates();
      },
      error: error => {
        this.error = isNotFound(error) ? 'NOT_FOUND' : 'FAILED';
        this.fetchingAthlete.fetching = false;
      }
    })
  }

  fetchCertificates() {
      if (this.athleteId && this.meetingId && this.meeting.data?.has_certificates) {
          this.athleteService.getCertificatesByAthleteAndMeeting(this.athleteId, this.meetingId).subscribe({
              next: (response) => {
                  this.certificates = response;
              }
          })
      }
  }

  getCertificateUrl(certificate: Certificate) {
      let url = certificate.url;
      if (!certificate.url) url = "https://download.swimresults.de" + certificate.path;
      return url;
  }

}
