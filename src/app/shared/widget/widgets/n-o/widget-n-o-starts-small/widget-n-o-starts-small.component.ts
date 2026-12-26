import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import {WidgetNOSmallComponent} from "../widget-n-o-small.component";
import {RouteService} from "../../../../../core/service/route.service";
import {SpinnerComponent} from '../../../../elements/spinner/spinner.component';
import {WidgetTitleComponent} from '../../../widget-title/widget-title.component';
import {TranslatePipe} from '@ngx-translate/core';
import {StartService} from '@swimresults/angular';

@Component({
    selector: 'sr-widget-n-o-starts-small',
    templateUrl: './../widget-n-o-small.component.html',
    styleUrls: ['./widget-n-o-starts-small.component.scss', './../widget-n-o-small.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SpinnerComponent, WidgetTitleComponent, TranslatePipe]
})
export class WidgetNOStartsSmallComponent extends WidgetNOSmallComponent {
    private startService = inject(StartService);
    protected override routeService: RouteService;

    constructor() {
        const routeService = inject(RouteService);

        super(routeService)
        this.routeService = routeService;

        this.countName = "Starts";
    }

    override fetchNumber() {
        if (!this.meetingId) return;
        this.fetching.fetching = true;
        this.startService.getStartsAmountByMeeting(this.meetingId).subscribe({
            next: data => {
                this.n = data;
                this.fetching.fetching = false;
            },
            error: _ => this.fetching.fetching = false
        })
    }
}
