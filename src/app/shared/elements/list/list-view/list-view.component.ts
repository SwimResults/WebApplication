import {Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy} from '@angular/core';
import {PanelComponent} from '../../panel/panel.component';
import {ListFilterRowComponent} from '../filter/list-filter-row/list-filter-row.component';
import {ListTileComponent} from '../list-tile/list-tile.component';
import {IsVisibleDirective} from '../../../../core/directive/is-visible.directive';
import {LoadErrorComponent} from '../../load-error/load-error.component';
import {SpinnerComponent} from '../../spinner/spinner.component';
import {TranslatePipe} from '@ngx-translate/core';
import {IListTile, RefreshListRequest, PagingRequest, FetchingModel, ListFilterRequest, ListConfig} from '@swimresults/angular';

@Component({
    selector: 'sr-list-view',
    templateUrl: './list-view.component.html',
    styleUrls: ['./list-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LoadErrorComponent, PanelComponent, ListFilterRowComponent, ListTileComponent, IsVisibleDirective, SpinnerComponent, TranslatePipe]
})
export class ListViewComponent implements OnInit {
  @Input() data!: IListTile[];
  @Input() useSearch: boolean = true;
  @Input() fetching: FetchingModel = {fetching: false};
  /** the last request failed: shows an error with a retry button below the entries */
  @Input() failed: boolean = false;
  @Input() config: ListConfig = {showMoreButton: true, showSetUserAthleteButton: false, showUnsetUserAthleteButton: false}
  @Output() refreshData: EventEmitter<RefreshListRequest> = new EventEmitter<RefreshListRequest>();

  limit: number = 30;
  searchQuery: string = "";
  lastOffset: number = -1;

  showFetchingSpinner: boolean = false;

  ngOnInit() {
    window.scroll(0,0);
    if (!this.useSearch)
      this.refresh();
  }

  fetchData(fetch: boolean) {
    if (fetch) {
      this.refresh();
    }
  }

  /** requests the entries that couldn't be loaded */
  retry() {
    this.lastOffset = -1;
    this.refresh();
  }

  reload() {
      this.data = [];
      this.lastOffset = -1
      this.refresh();
  }

  refresh() {
    if (this.data && this.data.length && this.lastOffset == this.data.length) {
      this.showFetchingSpinner = false;
      return;
    }
    this.showFetchingSpinner = true;
    this.lastOffset = this.data?.length;
    this.refreshData.emit({
        paging: new PagingRequest(this.limit, this.data?.length, this.searchQuery.toLowerCase())
      }
    )
  }

  onSearch(event: ListFilterRequest) {
    this.searchQuery = event.query;
    this.data = [];
    this.lastOffset = -1
    this.refresh();
    // this.refreshData.emit({
    //   paging: new PagingRequest(this.limit, 0, event.toLowerCase())
    //   }
    // )
  }
}
