import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {MatIcon} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {MeetingImpl} from '@swimresults/angular';

@Component({
    selector: 'sr-meeting-list-tile',
    templateUrl: './meeting-list-tile.component.html',
    styleUrls: ['./meeting-list-tile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, MatIcon, RouterLink]
})
export class MeetingListTileComponent implements OnInit{
  private translateService = inject(TranslateService);

  @Input() meeting!: MeetingImpl;

  dateString?: string;

  ngOnInit() {
    this.fetchTranslations()
  }

  fetchTranslations() {
    if (!this.meeting) return;
    let sf = this.meeting.getDateString(true);
    const s1 = sf.split("#");

    if (s1.length == 3 || s1.length == 5) {

      this.translateService.get("COMMON.DATE.MONTH." + s1[1]).subscribe(tr => {
        sf = sf.replace("#" + s1[1] + "#", tr);

        if (s1.length == 5) {

          this.translateService.get("COMMON.DATE.MONTH." + s1[3]).subscribe(tr => {
            sf = sf.replace("#" + s1[3] + "#", tr);
            this.dateString = sf;
          })
        } else {
          this.dateString = sf;
        }
      })

    } else {
      this.dateString = sf;
    }
  }
}
