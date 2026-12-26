import {Component, EventEmitter, Input, Output, ChangeDetectionStrategy} from '@angular/core';
import {ChangeHeatEvent, LiveSettingsData} from "../livetiming.component";
import {HeatTimesComponent} from '../../../../../shared/elements/heat-times/heat-times.component';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {HeatImpl, MeetingImpl, MeetingStates} from '@swimresults/angular';

@Component({
    selector: 'sr-livetiming-header',
    templateUrl: './livetiming-header.component.html',
    styleUrls: ['./livetiming-header.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [HeatTimesComponent, MatSlideToggle]
})
export class LivetimingHeaderComponent {
  //@Input() event!: MeetingEvent;
  @Input() liveSettingsData!: LiveSettingsData;
  @Input() heat?: HeatImpl
  @Output() changeHeat: EventEmitter<ChangeHeatEvent> = new EventEmitter<ChangeHeatEvent>();

  @Input() meeting!: MeetingImpl;

  meetingStates = MeetingStates;


  onLiveButtonClick() {
    this.liveSettingsData.isLive = !this.liveSettingsData.isLive;
    if (this.liveSettingsData.isLive) {
      this.changeHeat.emit({
        name: "nothing",
        next: true
      } as ChangeHeatEvent)
    } else {
      this.changeHeat.emit({
        name: "nothing",
        next: false
      } as ChangeHeatEvent)
    }
  }
}
