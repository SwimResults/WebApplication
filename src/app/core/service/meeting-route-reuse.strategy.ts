import {Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, BaseRouteReuseStrategy} from '@angular/router';

/**
 * Builds the page again when another meeting is opened (year switch). The router would keep the page if only the
 * meeting in the address changes, and lists that were loaded before would still show the old meeting.
 */
@Injectable()
export class MeetingRouteReuseStrategy extends BaseRouteReuseStrategy {
    override shouldReuseRoute(future: ActivatedRouteSnapshot, current: ActivatedRouteSnapshot): boolean {
        return super.shouldReuseRoute(future, current) && future.params['event'] === current.params['event'];
    }
}
