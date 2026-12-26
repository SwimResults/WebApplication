import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import {TranslatePipe, TranslateService} from "@ngx-translate/core";

@Component({
    selector: 'sr-no-content',
    templateUrl: './no-content.component.html',
    styleUrls: ['./no-content.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe]
})
export class NoContentComponent {
  private translateService = inject(TranslateService);

  @Input() serviceOffline?: "MEETING" | "ATHLETE" | "START" | "IMPORT" | "USER";

  systemParam = {system: this.serviceOffline}

  constructor() {
      if (this.serviceOffline) {
        this.translateService.get('COMMON.ERROR.SERVICE_OFFLINE.' + this.serviceOffline).subscribe(sys => {
          this.systemParam.system = sys;
        })
      }
  }
}
