import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {count, Subscription} from "rxjs";
import {RouteService} from "../../../../core/service/route.service";
import {SpinnerComponent} from '../../../elements/spinner/spinner.component';
import {WidgetTitleComponent} from '../../widget-title/widget-title.component';
import {TranslatePipe} from '@ngx-translate/core';
import {FetchingModel} from '@swimresults/angular';

@Component({
    selector: 'sr-widget-n-o-small',
    templateUrl: './widget-n-o-small.component.html',
    styleUrls: ['./widget-n-o-small.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SpinnerComponent, WidgetTitleComponent, TranslatePipe]
})
export class WidgetNOSmallComponent implements OnInit, OnDestroy {
    meetingId?: string;
    meetingIdSubscription?: Subscription;

    fetching: FetchingModel = {fetching: true} as FetchingModel;

    private _countName: string = "Anzahl";
    n: number = 0;

    constructor(
        protected routeService?: RouteService // eslint-disable-line @angular-eslint/prefer-inject
    ) {
        if (this.routeService)
            this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
                this.meetingId = data;
            })
    }

    ngOnInit() {
        this.fetching.fetching = true;
        this.fetchNumber();
    }

    ngOnDestroy() {
        if (this.meetingIdSubscription)
            this.meetingIdSubscription.unsubscribe();
    }

    fetchNumber() {
        this.n = 42;
        this.fetching.fetching = false;
    }


    get countName(): string {
        return this._countName;
    }

    set countName(value: string) {
        this._countName = value;
    }

    protected readonly count = count;
}
