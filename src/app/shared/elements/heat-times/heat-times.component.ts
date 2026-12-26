import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {HeatImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-heat-times',
    templateUrl: './heat-times.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./heat-times.component.scss']
})
export class HeatTimesComponent {
  @Input() heat!: HeatImpl;
  @Input() orientation: "horizontal" | "vertical" = "vertical";
  @Input() fixedTimeWidth?: "80";

  getLiveTimeClass() {
    // delay
    return this.heat.isDelayed(true)  ? 'late' : 'on-time';
  }

  getEstimationTimeClass() {
    return this.heat.hasStartDelayEstimationTime() ? '' : 'estimation-no-start'
  }

}
