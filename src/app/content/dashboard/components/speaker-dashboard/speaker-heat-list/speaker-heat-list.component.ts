import {Component, ElementRef, Injector, afterNextRender, effect, inject, input, output, viewChild, ChangeDetectionStrategy} from '@angular/core';
import {TranslatePipe} from '@ngx-translate/core';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatIcon} from '@angular/material/icon';
import {PanelComponent} from '../../../../../shared/elements/panel/panel.component';
import {HeatTimesComponent} from '../../../../../shared/elements/heat-times/heat-times.component';
import {IconPanelComponent} from '../../../../../shared/elements/icon-panel/icon-panel.component';
import {BtnComponent} from '../../../../../shared/elements/buttons/btn/btn.component';
import {SpeakerEventGroup} from '../speaker-heat';

/** All heats of the meeting by event: select one to announce, tick it once it is announced. */
@Component({
    selector: 'sr-speaker-heat-list',
    templateUrl: './speaker-heat-list.component.html',
    styleUrl: './speaker-heat-list.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe, MatCheckbox, MatIcon, PanelComponent, HeatTimesComponent, IconPanelComponent, BtnComponent]
})
export class SpeakerHeatListComponent {
    private injector = inject(Injector);

    readonly groups = input.required<SpeakerEventGroup[]>();
    readonly announced = input.required<ReadonlySet<string>>();
    readonly currentKey = input<string>();
    readonly selectedKey = input<string>();
    readonly listTitle = input.required<string>();
    readonly listSubtitle = input<string>();
    /** finished heats not ticked yet */
    readonly finishedUnannounced = input(0);

    readonly selectHeat = output<string>();
    readonly toggleAnnounced = output<string>();
    readonly markFinishedAnnounced = output<void>();
    readonly resetAnnounced = output<void>();

    private scrollContainer = viewChild<ElementRef<HTMLElement>>('scrollContainer');
    /** the current heat the list last scrolled to; refreshed data does not scroll again */
    private scrolledTo?: string;

    constructor() {
        // scroll to the current heat when it changes (or its row first appears), not on every data refresh, so a
        // speaker browsing the list stays where they are
        effect(() => {
            const key = this.currentKey();
            this.groups();
            if (key && key !== this.scrolledTo) {
                afterNextRender(() => {
                    if (this.scrollTo(key)) this.scrolledTo = key;
                }, {injector: this.injector});
            }
        });
    }

    groupAnnounced(group: SpeakerEventGroup): number {
        return group.heats.filter(h => this.announced().has(h.key)).length;
    }

    /** false if the row is not there (yet) */
    private scrollTo(key: string): boolean {
        const container = this.scrollContainer()?.nativeElement;
        const row = container?.querySelector<HTMLElement>(`[data-key="${key}"]`);
        if (!container || !row) return false;
        // only the list scrolls, not the page; below the sticky event header, keep the heat before it in view
        const head = row.parentElement?.querySelector<HTMLElement>('.heat-group-head')?.offsetHeight ?? 0;
        container.scrollTo({top: Math.max(row.offsetTop - head - row.offsetHeight - 4, 0), behavior: 'smooth'});
        return true;
    }
}
