import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import {Subscription} from "rxjs";
import {RouteService} from "../../../../core/service/route.service";
import {SpinnerComponent} from '../../../../shared/elements/spinner/spinner.component';
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {FileListTileComponent} from '../file-list-tile/file-list-tile.component';
import {NoContentComponent} from '../../../../shared/elements/no-content/no-content.component';
import {TranslatePipe} from '@ngx-translate/core';
import {LoadErrorComponent} from '../../../../shared/elements/load-error/load-error.component';
import {StorageFile, FileService, FetchingModel} from '@swimresults/angular';

@Component({
    selector: 'sr-file-list',
    templateUrl: './file-list.component.html',
    styleUrls: ['./file-list.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [LoadErrorComponent, SpinnerComponent, PanelComponent, FileListTileComponent, NoContentComponent, TranslatePipe]
})
export class FileListComponent implements OnDestroy {
  private routeService = inject(RouteService);
  private fileService = inject(FileService);

  meetingId?: string;
  meetingIdSubscription: Subscription;
  files: StorageFile[] = []

  fetchingFiles: FetchingModel = {fetching: false};
  failed: boolean = false;

  constructor() {
    this.meetingIdSubscription = this.routeService.currentMeetingId.subscribe(data => {
      this.meetingId = data;
      this.fetchFiles();
    })
  }

  fetchFiles() {
    if (!this.meetingId) return;
    this.fetchingFiles.fetching = true;
        this.failed = false;
        const error = () => {
            this.failed = true;
            this.fetchingFiles.fetching = false;
        };
    this.fileService.getFileListByMeeting(this.meetingId).subscribe({next: data => {
      this.files = data;
      this.fetchingFiles.fetching = false;
    }, error})
  }

  ngOnDestroy(): void {
    this.meetingIdSubscription.unsubscribe();
  }
}
