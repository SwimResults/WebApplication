import {Component, input, ChangeDetectionStrategy} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';
import {MatIcon} from '@angular/material/icon';
import {PanelComponent} from '../../../../../shared/elements/panel/panel.component';
import {HeatTimesComponent} from '../../../../../shared/elements/heat-times/heat-times.component';
import {SpeakerHeat} from '../speaker-heat';

/**
 * Event and heat number in large type, the event name and the heat's times; content goes below, an element with
 * `cardAside` next to the numbers.
 */
@Component({
    selector: 'sr-speaker-heat-card',
    templateUrl: './speaker-heat-card.component.html',
    styleUrl: './speaker-heat-card.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe, MatIcon, PanelComponent, HeatTimesComponent]
})
export class SpeakerHeatCardComponent {
    readonly cardTitle = input.required<string>();
    readonly heat = input<SpeakerHeat>();
    /** shown instead of the heat when there is none */
    readonly emptyText = input<string>('');
}
