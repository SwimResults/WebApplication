import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import {Subscription} from "rxjs";
import {RouteService} from "../../../../../core/service/route.service";
import {WidgetTitleComponent} from '../../../widget-title/widget-title.component';
import {MatIcon} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';
import {MeetingImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-widget-weblinks-small',
    templateUrl: './widget-weblinks-small.component.html',
    styleUrl: './widget-weblinks-small.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [WidgetTitleComponent, MatIcon, TranslatePipe]
})
export class WidgetWeblinksSmallComponent implements OnDestroy {
    private routeService = inject(RouteService);

    meeting?: MeetingImpl;
    meetingSubscription: Subscription;

    constructor() {
        this.meetingSubscription = this.routeService.currentMeeting.subscribe(data => {
            this.meeting = new MeetingImpl(data.meeting);
        })
    }

    ngOnDestroy() {
        this.meetingSubscription.unsubscribe();
    }
}
