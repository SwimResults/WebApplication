import {Component, Input, OnInit, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {ComponentClass, widgetComponents} from "../widgets/widgets";
import {WidgetDirective} from "../../../core/directive/widget.directive";
import {Widget} from '@swimresults/angular';

@Component({
    selector: 'sr-widget-tile',
    templateUrl: './widget-tile.component.html',
    styleUrls: ['./widget-tile.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [WidgetDirective]
})
export class WidgetTileComponent implements OnInit {

  @Input() widget: Widget = {} as Widget;


  @ViewChild(WidgetDirective, {static: true}) srWidget!: WidgetDirective;

  ngOnInit(): void {
    this.loadComponents();
  }

  loadComponents(): void {
    if (!this.srWidget) return;
    const viewContainerRef = this.srWidget.viewContainerRef;
    viewContainerRef.clear();

    const selector = this.widget.content + '-' + this.widget.size?.toLowerCase();
    let widgetComp: ComponentClass | undefined = widgetComponents.get(selector);
    if (widgetComp == undefined) {
      const selector = 'not-found-' + this.widget.size?.toLowerCase();
      widgetComp = widgetComponents.get(selector);
    }

    if (widgetComp != undefined) {
      viewContainerRef.createComponent(widgetComp);
    }
  }
}
