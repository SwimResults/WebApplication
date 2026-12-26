import {Component, Input, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'sr-nav-group',
    templateUrl: './nav-group.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./nav-group.component.scss']
})
export class NavGroupComponent {
  @Input() title?: string;
}
