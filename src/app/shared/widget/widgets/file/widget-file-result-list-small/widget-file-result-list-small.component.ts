import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {WidgetFileSmallComponent} from "../widget-file-small.component";
import {FileIconComponent} from '../../../../elements/file-icon/file-icon.component';
import {WidgetInfoTextComponent} from '../../../widget-info-text/widget-info-text.component';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-widget-file-result-list-small',
    templateUrl: './../widget-file-small.component.html',
    styleUrls: ['./../widget-file-small.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FileIconComponent, WidgetInfoTextComponent, TranslatePipe]
})
export class WidgetFileResultListSmallComponent extends WidgetFileSmallComponent implements OnInit {
    ngOnInit() {
        this.fetchFile("RESULTS_LIST")
    }
}
