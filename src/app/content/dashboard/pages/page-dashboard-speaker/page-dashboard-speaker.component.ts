import {Component, ChangeDetectionStrategy} from '@angular/core';
import {SpeakerDashboardComponent} from '../../components/speaker-dashboard/speaker-dashboard.component';

@Component({
    selector: 'sr-page-dashboard-speaker',
    templateUrl: './page-dashboard-speaker.component.html',
    styleUrl: './page-dashboard-speaker.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SpeakerDashboardComponent]
})
export class PageDashboardSpeakerComponent {

}
