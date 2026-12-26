import {Component, ChangeDetectionStrategy} from '@angular/core';
import {AdminMainViewComponent} from '../../components/admin-main-view/admin-main-view.component';

@Component({
    selector: 'sr-page-admin-event',
    templateUrl: './page-admin-event.component.html',
    styleUrls: ['./page-admin-event.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [AdminMainViewComponent]
})
export class PageAdminEventComponent {

}
