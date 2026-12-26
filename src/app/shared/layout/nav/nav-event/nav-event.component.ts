import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {NavGroupComponent} from '../../../elements/nav/nav-group/nav-group.component';
import {NavLinkComponent} from '../../../elements/nav/nav-link/nav-link.component';
import {HasScopeDirective} from '../../../../core/directive/has-scope.directive';
import {IsAdminDirective} from '../../../../core/directive/is-admin.directive';
import {TranslatePipe} from '@ngx-translate/core';
import {Meeting} from '@swimresults/angular';

@Component({
    selector: 'sr-nav-event',
    templateUrl: './nav-event.component.html',
    styleUrls: ['./nav-event.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavGroupComponent, NavLinkComponent, HasScopeDirective, IsAdminDirective, TranslatePipe]
})
export class NavEventComponent {
  @Input() meeting?: Meeting;
  @Input() meetingId?: string;

}
