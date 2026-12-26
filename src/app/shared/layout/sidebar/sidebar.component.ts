import {Component, ChangeDetectionStrategy} from '@angular/core';
import {NavComponent} from '../nav/nav.component';

@Component({
    selector: 'sr-sidebar',
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavComponent]
})
export class SidebarComponent {

    refresh() {
        window.location.href = "/";
    }
}
