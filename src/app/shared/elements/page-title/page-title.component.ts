import {Component, Input, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'sr-page-title',
    templateUrl: './page-title.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./page-title.component.scss']
})
export class PageTitleComponent {
  @Input() title_name!: string;
}
