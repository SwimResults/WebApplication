import {Component, Input, inject, ChangeDetectionStrategy} from '@angular/core';
import {IsAuthedDirective} from '../../../../core/directive/is-authed.directive';
import {ListViewComponent} from '../../../../shared/elements/list/list-view/list-view.component';
import {TranslatePipe} from '@ngx-translate/core';
import {Athlete, AthleteService, UserService, Meeting, IListTile, RefreshListRequest, AthleteListTile, FetchingModel} from '@swimresults/angular';

@Component({
    selector: 'sr-athlete-list-view',
    templateUrl: './athlete-list-view.component.html',
    styleUrls: ['./athlete-list-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [IsAuthedDirective, ListViewComponent, TranslatePipe]
})
export class AthleteListViewComponent {
    private athleteService = inject(AthleteService);
    private userService = inject(UserService);

    @Input() meeting?: Meeting;
    @Input() meetingId: string | undefined;
    athletes: Athlete[] = [];
    listAthletes: IListTile[] = [];
    following: Athlete[] = [];
    listFollowing: IListTile[] = [];

    fetchingAthletes: FetchingModel = {fetching: false};
    fetchingFollowing: FetchingModel = {fetching: false};
    athletesFailed: boolean = false;
    followingFailed: boolean = false;

    fetchFollowing(request?: RefreshListRequest) {
        if (request && request.paging.offset != 0) return;
        this.fetchingFollowing.fetching = true;
        this.followingFailed = false;
        const error = () => {
            this.followingFailed = true;
            this.fetchingFollowing.fetching = false;
        };
        this.userService.getUser().subscribe({next: data => {
            this.following = [];
            this.listFollowing = [];
            if (data.following) {
                if (data.following.length <= 0) this.fetchingFollowing.fetching = false;
                for (const follower of data.following) {
                    this.athleteService.getAthleteById(follower.athlete_id).subscribe({next: ath => {
                        if (!this.meetingId) {
                            this.following.push(ath);
                            this.appendFollowing(ath);
                        } else if (ath.participation) {
                            for (const string of ath.participation) {
                                if (string == this.meetingId) {
                                    this.following.push(ath);
                                    this.appendFollowing(ath);
                                }
                            }
                        }
                        this.fetchingFollowing.fetching = false;
                    }, error})
                }
            } else {
                this.fetchingFollowing.fetching = false;
            }
        }, error})
    }

    appendFollowing(athlete: Athlete) {
        if (!athlete) return;
        this.listFollowing.push(new AthleteListTile(athlete));
    }

    fetchAthletes(request: RefreshListRequest) {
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
        if (this.meetingId == undefined) {
            this.athleteService.getAthletes(request.paging).subscribe({next: data => {
                this.appendAthletes(data);
                this.fetchingAthletes.fetching = false;
            }, error})
        } else {
            this.athleteService.getAthletesByMeeting(this.meetingId, request.paging).subscribe({next: data => {
                this.appendAthletes(data);
                this.fetchingAthletes.fetching = false;
            }, error})
        }
    }

    appendAthletes(athletes: Athlete[]) {
        if (!athletes) return;
        this.athletes.concat(athletes);
        athletes.forEach(athlete => {
            this.listAthletes.push(new AthleteListTile(athlete));
        })
    }
}
