import {Component, ChangeDetectionStrategy} from '@angular/core';
import {NavGroupComponent} from '../../../elements/nav/nav-group/nav-group.component';
import {NavLinkComponent} from '../../../elements/nav/nav-link/nav-link.component';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-nav-default',
    templateUrl: './nav-default.component.html',
    styleUrls: ['./nav-default.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NavGroupComponent, NavLinkComponent, TranslatePipe]
})
export class NavDefaultComponent {


}
