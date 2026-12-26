import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import {ReplaySubject, Subscription} from "rxjs";
import {RouteService} from "../../../../core/service/route.service";
import {ViewportScroller} from "@angular/common";
import {AdminHeatToolComponent} from '../admin-heat-tool/admin-heat-tool.component';
import {AdminImportToolComponent} from '../admin-import-tool/admin-import-tool.component';
import {AdminReportViewComponent} from '../admin-report-view/admin-report-view.component';
import {AdminLiveMessageToolComponent} from '../admin-live-message-tool/admin-live-message-tool.component';
import {MeetingImpl, Heat} from '@swimresults/angular';

@Component({
    selector: 'sr-admin-main-view',
    templateUrl: './admin-main-view.component.html',
    styleUrls: ['./admin-main-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [AdminHeatToolComponent, AdminLiveMessageToolComponent, AdminImportToolComponent, AdminReportViewComponent]
})
export class AdminMainViewComponent implements OnDestroy {
  private routeService = inject(RouteService);
  private scroller = inject(ViewportScroller);

  meeting?: MeetingImpl;
  meetingId?: string;
  meetingSubscription: Subscription;
  meetingIdSubscription: Subscription;

  showHeat: ReplaySubject<Heat> = new ReplaySubject<Heat>();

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

  onShowHeat(h: Heat) {
    this.showHeat.next(h)
    this.scroller.scrollToAnchor("heat_tool");
  }
}
