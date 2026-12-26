import {Component, OnDestroy, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Clock} from "../clock.class";

@Component({
    selector: 'sr-widget-clock-medium',
    templateUrl: './../widget-clock.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./widget-clock-medium.component.scss', './../widget-clock.component.scss']
})
export class WidgetClockMediumComponent implements OnInit, OnDestroy {
    clock: Clock = new Clock();
    ngOnInit(): void {
        this.clock.run();
    }

    ngOnDestroy(): void {
        this.clock.stop();
    }
}
