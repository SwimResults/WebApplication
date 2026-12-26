import {Component, ChangeDetectionStrategy} from '@angular/core';
import {PanelComponent} from '../../../../shared/elements/panel/panel.component';
import {BtnComponent} from '../../../../shared/elements/buttons/btn/btn.component';
import {MatIcon} from '@angular/material/icon';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
    selector: 'sr-example1',
    templateUrl: './example1.component.html',
    styleUrls: ['./example1.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [PanelComponent, BtnComponent, MatIcon, TranslatePipe]
})
export class Example1Component {

}
