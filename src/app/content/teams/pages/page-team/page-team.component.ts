import { Component, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {Subscription} from "rxjs";
import {RouteService} from "../../../../core/service/route.service";
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {TeamProfileIntroComponent} from '../../components';
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {MatIcon} from '@angular/material/icon';
import {BtnComponent} from '../../../../shared/elements/buttons/btn/btn.component';
import {ListViewComponent} from '../../../../shared/elements/list/list-view/list-view.component';
import {TranslatePipe} from '@ngx-translate/core';
import {LoadErrorComponent} from '../../../../shared/elements/load-error/load-error.component';
import {isNotFound} from '../../../../core/function/error.functions';
import {Athlete, Team, IListTile, AthleteService, TeamService, RefreshListRequest, TeamAthleteListTile, FetchingModel} from '@swimresults/angular';

@Component({
    selector: 'sr-page-team',
    templateUrl: './page-team.component.html',
    styleUrls: ['./page-team.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        LoadErrorComponent, SpinnerComponent,
        TeamProfileIntroComponent,
        PanelComponent,
        MatIcon,
        BtnComponent,
        ListViewComponent,
        TranslatePipe
    ]
})
export class PageTeamComponent implements OnInit, OnDestroy {
    private teamService = inject(TeamService);
    private athleteService = inject(AthleteService);
    private activatedRoute = inject(ActivatedRoute);
    private routeService = inject(RouteService);

    meetingId: string | undefined;
    private meetingIdSubscription: Subscription;
    team: Team = {} as Team;
    teamId?: string;
    teamAlias?: string;
    athletes: Athlete[] = [];
    listAthletes: IListTile[] = [];

    fetchingTeam: FetchingModel = {fetching: false}
    fetchingAthletes: FetchingModel = {fetching: false}
    error?: 'FAILED' | 'NOT_FOUND';
    athletesFailed: boolean = false;


    constructor() {
        this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
            this.meetingId = data;
        })
    }


    ngOnDestroy() {
        this.meetingIdSubscription.unsubscribe();
    }

    ngOnInit(): void {
        this.activatedRoute.params.subscribe(s => {
            const s0: string = s["entity_id"];
            if (s0.includes("@")) {
                this.teamAlias = s0.split("@", 2)[1];
            } else {
                this.teamId = s0;
            }
            this.fetchTeam();
        });
    }

    fetchTeam() {
        const team$ = this.teamId ? this.teamService.getTeamById(this.teamId)
            : this.teamAlias ? this.teamService.getTeamByAlias(this.teamAlias) : undefined;
        if (!team$) {
            this.error = 'NOT_FOUND';
            return;
        }
        this.fetchingTeam.fetching = true;
        this.error = undefined;
        team$.subscribe({
            next: data => {
                this.team = data;
                this.teamId = data._id;
                this.fetchingTeam.fetching = false;
            },
            error: error => {
                this.error = isNotFound(error) ? 'NOT_FOUND' : 'FAILED';
                this.fetchingTeam.fetching = false;
            }
        })
    }


    fetchAthletes(request: RefreshListRequest) {
        if (!this.teamId) return;
        this.fetchingAthletes.fetching = true;
        this.athletesFailed = false;
        const error = () => {
            this.athletesFailed = true;
            this.fetchingAthletes.fetching = false;
        };
        if (request.paging.offset == 0) {
            this.athletes = [];
            this.listAthletes = [];
        }
        if (this.meetingId === undefined) {
            this.athleteService.getAthletesByTeam(this.teamId, request.paging).subscribe({next: data => {
                this.appendAthletes(data);
                this.fetchingAthletes.fetching = false;
            }, error})
        } else {
            this.athleteService.getAthletesByTeamAndMeeting(this.teamId, this.meetingId, request.paging).subscribe({next: data => {
                this.appendAthletes(data);
                this.fetchingAthletes.fetching = false;
            }, error})
        }
    }

    appendAthletes(athletes: Athlete[]) {
        if (!athletes) return;
        this.athletes.concat(athletes);
        athletes.forEach(athlete => {
            this.listAthletes.push(new TeamAthleteListTile(athlete));
        })
    }
}
