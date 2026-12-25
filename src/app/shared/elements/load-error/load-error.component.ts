import {Component, EventEmitter, Input, OnDestroy, OnInit, Output, inject} from '@angular/core';
import {Subscription} from 'rxjs';
import {MatIcon} from '@angular/material/icon';
import {TranslateModule} from '@ngx-translate/core';
import {BtnComponent} from '../buttons/btn/btn.component';
import {ReconnectService} from '../../../core/service/reconnect.service';

/**
 * Shown instead of content that couldn't be loaded. `retry` is emitted for the button, and by itself when the browser
 * is online again. With `notFound` it says that the page doesn't exist, without a button.
 */
@Component({
    selector: 'sr-load-error',
    templateUrl: './load-error.component.html',
    styleUrls: ['./load-error.component.scss'],
    imports: [BtnComponent, MatIcon, TranslateModule]
})
export class LoadErrorComponent implements OnInit, OnDestroy {
    private reconnectService = inject(ReconnectService);

    @Input() notFound: boolean = false;
    @Output() retry: EventEmitter<void> = new EventEmitter<void>();

    private subscription?: Subscription;

    ngOnInit() {
        this.subscription = this.reconnectService.retry$.subscribe(() => {
            if (!this.notFound) this.retry.emit();
        });
    }

    ngOnDestroy() {
        this.subscription?.unsubscribe();
    }
}
