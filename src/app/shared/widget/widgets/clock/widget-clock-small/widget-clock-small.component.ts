import {Component, OnDestroy, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Clock} from "../clock.class";

@Component({
    selector: 'sr-widget-clock-small',
    templateUrl: './../widget-clock.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./widget-clock-small.component.scss', './../widget-clock.component.scss']
})
export class WidgetClockSmallComponent implements OnInit, OnDestroy {
    clock: Clock = new Clock();
    ngOnInit(): void {
        this.clock.run();
    }

    ngOnDestroy(): void {
        this.clock.stop();
    }
}
