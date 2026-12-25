import { Injectable, inject } from '@angular/core';
import {ActivatedRoute, NavigationEnd, Router} from "@angular/router";
import {BehaviorSubject, distinctUntilChanged, filter, map, mergeMap} from "rxjs";
import {isNotFound} from "../function/error.functions";
import {ReconnectService} from "./reconnect.service";
import {RouteEvent, MeetingService, Meeting} from '@swimresults/angular';

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  private meetingService = inject(MeetingService);

  private reconnectService = inject(ReconnectService);

  /** nothing is emitted before the meeting is loaded (or it is known that the page has none) */
  private currentMeetingSubject = new BehaviorSubject<RouteEvent>({} as RouteEvent);
  public currentMeeting = this.currentMeetingSubject.asObservable().pipe(filter(data => !!data.meeting), distinctUntilChanged());
  private currentMeetingIdSubject= new BehaviorSubject<string | undefined>("");
  public currentMeetingId = this.currentMeetingIdSubject.asObservable().pipe(distinctUntilChanged());

  /** the meeting of the page couldn't be loaded */
  private meetingErrorSubject = new BehaviorSubject<'FAILED' | 'NOT_FOUND' | undefined>(undefined);
  public meetingError = this.meetingErrorSubject.asObservable().pipe(distinctUntilChanged());

  constructor() {
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.activatedRoute),
      map((route) => {
        let ev: string | null = null;
        while (route.firstChild) {
          route = route.firstChild;
          if (route.snapshot.paramMap.has('event')) {
            ev = route.snapshot.paramMap.get('event');
            break;
          }
        }

        if (ev) this.currentMeetingIdSubject.next(ev);
        else this.currentMeetingIdSubject.next(undefined);

        this.loadMeeting(ev);
        return route;
      }),
      mergeMap((route) => {
        return route.data;
      })
    )
      .subscribe();
  }

  /** tries again to load the meeting; if it works, the content of the page is loaded again as well */
  retryMeeting() {
    if (!this.meetingErrorSubject.value) return; // already loaded: retryAll() also reaches the error of the meeting
    this.loadMeeting(this.currentMeetingIdSubject.value ?? null, () => this.reconnectService.retryAll());
  }

  private loadMeeting(meetingId: string | null, loaded?: () => void) {
    if (!meetingId) {
      this.meetingErrorSubject.next(undefined);
      this.currentMeetingSubject.next({meeting: {} as Meeting, has_meeting: false});
      return;
    }
    this.meetingService.getCachedMeetingByMeetId(meetingId).subscribe({
      next: data => {
        if (this.currentMeetingIdSubject.value !== meetingId) return; // another page was opened in the meantime
        this.meetingErrorSubject.next(undefined);
        this.currentMeetingSubject.next({meeting: data, has_meeting: true});
        loaded?.();
      },
      error: error => {
        if (this.currentMeetingIdSubject.value !== meetingId) return;
        this.meetingErrorSubject.next(isNotFound(error) ? 'NOT_FOUND' : 'FAILED');
      }
    });
  }
}
