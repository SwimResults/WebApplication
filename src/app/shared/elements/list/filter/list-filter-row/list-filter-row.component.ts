import {Component, EventEmitter, Output, ChangeDetectionStrategy} from '@angular/core';
import {SearchFormComponent} from '../../../search-form/search-form.component';
import {ListFilterRequest} from '@swimresults/angular';

@Component({
    selector: 'sr-list-filter-row',
    templateUrl: './list-filter-row.component.html',
    styleUrls: ['./list-filter-row.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [SearchFormComponent]
})
export class ListFilterRowComponent {
  @Output() querySearch: EventEmitter<ListFilterRequest> = new EventEmitter<ListFilterRequest>();

  search(event: string) {
    this.querySearch.emit({query: event});
  }
}
