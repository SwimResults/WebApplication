import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import {Subscription} from "rxjs";
import {RouteService} from "../../../../../core/service/route.service";
import {MatIcon} from '@angular/material/icon';
import {MeetingImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-widget-meeting-medium',
    templateUrl: './widget-meeting-medium.component.html',
    styleUrls: ['./../widget-meeting.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatIcon]
})
export class WidgetMeetingMediumComponent implements OnDestroy {
  private routeService = inject(RouteService);

  meeting?: MeetingImpl;
  meetingId?: string;
  meetingSubscription: Subscription;
  meetingIdSubscription: Subscription;

  constructor() {
    this.meetingSubscription = this.routeService.currentMeeting.subscribe(data => {
      this.meeting = new MeetingImpl(data.meeting);
    })
    this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
      this.meetingId = data;
    })
  }

  ngOnDestroy() {
    this.meetingSubscription.unsubscribe();
    this.meetingIdSubscription.unsubscribe();
  }

}
