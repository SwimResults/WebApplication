import {Component, ChangeDetectionStrategy} from '@angular/core';
import {DashboardViewComponent} from '../../components/dashboard-view/dashboard-view.component';

@Component({
    selector: 'sr-page-dashboard-event',
    templateUrl: './page-dashboard-event.component.html',
    styleUrls: ['./page-dashboard-event.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DashboardViewComponent]
})
export class PageDashboardEventComponent {
  //
  // widgets: WidgetContainer[] = [
  //   {
  //     id: 1,
  //     orderPosition: 1,
  //     widgets: [
  //       {
  //         id: 1,
  //         size: "LARGE",
  //         user: "default",
  //         content: "meeting",
  //         orderPosition: 1,
  //         container: undefined
  //       }
  //     ]
  //   },
  //   {
  //     id: 2,
  //     orderPosition: 2,
  //     widgets: [
  //       {
  //         id: 1,
  //         size: "SMALL",
  //         user: "default",
  //         content: "clock",
  //         orderPosition: 1,
  //         container: undefined
  //       },
  //       {
  //         id: 2,
  //         size: "SMALL",
  //         user: "default",
  //         content: "swimresults",
  //         orderPosition: 2,
  //         container: undefined
  //       },
  //       {
  //         id: 3,
  //         size: "MEDIUM",
  //         user: "default",
  //         content: "coming-soon",
  //         orderPosition: 3,
  //         container: undefined
  //       }
  //     ]
  //   },
  //   {
  //     id: 3,
  //     orderPosition: 3,
  //     widgets: [
  //       {
  //         id: 1,
  //         size: "MEDIUM",
  //         user: "default",
  //         content: "map",
  //         orderPosition: 1,
  //         container: undefined
  //       }
  //     ]
  //   },
  // ]
}
