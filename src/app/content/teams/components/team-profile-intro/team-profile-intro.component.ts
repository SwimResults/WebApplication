import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import {countryFlags} from "../../../../core/constant/countryflags.constant";
import {BtnComponent} from "../../../../shared/elements/buttons/btn/btn.component";
import {MatIcon} from "@angular/material/icon";
import {ReportDialogService} from "../../../../core/service/report-dialog.service";
import {Team, UserReportSubjectType} from '@swimresults/angular';

@Component({
    selector: 'sr-team-profile-intro',
    templateUrl: './team-profile-intro.component.html',
    imports: [
        BtnComponent,
        MatIcon
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./team-profile-intro.component.scss']
})
export class TeamProfileIntroComponent {
    private reportDialogService = inject(ReportDialogService);

    @Input() team!: Team;

    flags: Map<string, string> = countryFlags;

    reportIssue() {
        this.reportDialogService.openReportDialog(this.team._id, UserReportSubjectType.TEAM, this.team.name);
    }
}
