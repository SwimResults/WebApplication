import {Component, ChangeDetectionStrategy} from '@angular/core';
import {FileListComponent} from '../file-list/file-list.component';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-file-list-view',
    templateUrl: './file-list-view.component.html',
    styleUrls: ['./file-list-view.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FileListComponent, TranslatePipe]
})
export class FileListViewComponent {

}
