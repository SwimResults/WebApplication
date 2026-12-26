import { Component, EventEmitter, Input, OnInit, Output, inject, ChangeDetectionStrategy } from '@angular/core';
import {BtnComponent} from '../../../../shared/elements/buttons/btn/btn.component';
import {MatIcon} from '@angular/material/icon';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {IconBtnComponent} from '../../../../shared/elements/buttons/icon-btn/icon-btn.component';
import {TranslatePipe} from '@ngx-translate/core';
import {MeetingPart, EventService, HeatService, MeetingImpl, Heat, HeatImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-admin-event-list',
    templateUrl: './admin-event-list.component.html',
    styleUrls: ['./admin-event-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [BtnComponent, MatIcon, NoContentComponent, PanelComponent, IconBtnComponent, TranslatePipe]
})
export class AdminEventListComponent implements OnInit {
    private eventService = inject(EventService);
    private heatService = inject(HeatService);

    @Input() meetingId?: string;
    @Input() meeting?: MeetingImpl;

    @Output() showHeat: EventEmitter<Heat> = new EventEmitter<Heat>();

    parts: MeetingPart[] = [];
    heats: Map<number, HeatImpl[]> = new Map<number, HeatImpl[]>()

    ngOnInit() {
        this.fetchLists();
    }

    fetchLists() {
        if (this.meetingId) {
            this.eventService.getEventsAsPartsByMeeting(this.meetingId).subscribe(data => {
                this.parts = data;
                this.fetchHeats();
            });
        }
    }

    fetchHeats() {
        if (!this.meetingId) return;
        this.heatService.getHeatsByMeeting(this.meetingId).subscribe(data => {
            if (data) {
                this.heats = new Map<number, HeatImpl[]>();
                for (const heat of data) {
                    let heats = this.heats.get(heat.event ?? 0);
                    if (!heats) {
                        heats = [];
                    }
                    heats.push(new HeatImpl(heat));
                    this.heats.set(heat.event ?? 0, heats);
                }
            }
        })
    }

  onShowHeat(heat: Heat) {
    this.showHeat.emit(heat);
  }
}
