import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import {ListViewComponent} from '../../../../shared/elements/list/list-view/list-view.component';
import {TranslatePipe} from '@ngx-translate/core';
import {Team, TeamService, Meeting, TeamListTile, RefreshListRequest, FetchingModel} from '@swimresults/angular';

@Component({
    selector: 'sr-team-list-view',
    templateUrl: './team-list-view.component.html',
    styleUrls: ['./team-list-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [ListViewComponent, TranslatePipe]
})
export class TeamListViewComponent {
  private teamService = inject(TeamService);

  @Input() meeting?: Meeting;
  @Input() meetingId: string | undefined;
  teams: Team[] = [];
  listTeams: TeamListTile[] = [];

  fetchingTeams: FetchingModel = {fetching: false};
  teamsFailed: boolean = false;

  fetchTeams(request: RefreshListRequest) {
    this.fetchingTeams.fetching = true;
        this.teamsFailed = false;
        const error = () => {
            this.teamsFailed = true;
            this.fetchingTeams.fetching = false;
        };
    if (request.paging.offset == 0) {
      this.teams = [];
      this.listTeams = [];
    }
    if (this.meetingId !== undefined) {
      this.teamService.getTeamsByMeeting(this.meetingId, request.paging).subscribe({next: data => {
        this.appendTeams(data)
        this.fetchingTeams.fetching = false;
      }, error})
    } else {
      this.teamService.getTeams(request.paging).subscribe({next: data => {
        this.appendTeams(data)
        this.fetchingTeams.fetching = false;
      }, error})
    }
  }

  appendTeams(teams: Team[]) {
    if (!teams) return;
    this.teams.concat(teams);
    teams.forEach(team => {
      this.listTeams.push(new TeamListTile(team));
    })
  }

  setTeams(teams: Team[]) {
    this.teams = teams;
    this.listTeams = [];
    teams.forEach(team => {
      this.listTeams.push(new TeamListTile(team));
    })
  }

}
