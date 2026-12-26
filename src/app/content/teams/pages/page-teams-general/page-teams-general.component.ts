import {Component, ChangeDetectionStrategy} from '@angular/core';
import {TeamListViewComponent} from '../../components/team-list-view/team-list-view.component';

@Component({
    selector: 'sr-page-teams-general',
    templateUrl: './page-teams-general.component.html',
    styleUrls: ['./page-teams-general.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TeamListViewComponent]
})
export class PageTeamsGeneralComponent {

}
