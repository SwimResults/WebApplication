import {Injectable} from '@angular/core';
import {Subject} from 'rxjs';

/** Tells all visible load errors to try again, e.g. because the browser is online again or another request worked. */
@Injectable({
    providedIn: 'root'
})
export class ReconnectService {
    private retrySubject = new Subject<void>();
    readonly retry$ = this.retrySubject.asObservable();

    constructor() {
        window.addEventListener('online', () => this.retryAll());
    }

    retryAll() {
        this.retrySubject.next();
    }
}
