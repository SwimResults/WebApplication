import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {TranslatePipe, TranslateService} from "@ngx-translate/core";
import {HeatTimesComponent} from '../../../../shared/elements/heat-times/heat-times.component';
import {IconPanelComponent} from '../../../../shared/elements/icon-panel/icon-panel.component';
import {BadgeComponent} from '../../../../shared/elements/badge/badge.component';
import {actualStart, hasPlannedStart} from '../event-list-times';
import {MeetingEvent, EventListHeatImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-event-list-event',
    templateUrl: './event-list-event.component.html',
    styleUrls: ['./event-list-event.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BadgeComponent, HeatTimesComponent, IconPanelComponent, TranslatePipe]
})
export class EventListEventComponent implements OnInit {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private translate = inject(TranslateService);

  @Input() event!: MeetingEvent;
  @Input() heatInfo?: EventListHeatImpl;

  @Input() clickable: boolean = false;

  /** the event is running now */
  @Input() current: boolean = false;

  heatString: string = "";
  heatsString: string = "";

  ngOnInit() {
    this.translate.get("COMMON.HEAT.PLURAL").subscribe(data => this.heatsString = data);
    this.translate.get("COMMON.HEAT.SINGULAR").subscribe(data => this.heatString = data);
  }

  hasStart(): boolean {
    return hasPlannedStart(this.heatInfo?.first_heat);
  }

  /** the actual or expected start, if only the planned one is missing */
  getKnownStart(): string | undefined {
    return actualStart(this.heatInfo?.first_heat);
  }

  openEvent() {
    if (!this.clickable) return;
    this.router.navigate([this.event.number], {relativeTo: this.route});
  }
}
