import {MeetingRouteReuseStrategy} from "./core/service/meeting-route-reuse.strategy";
import {importProvidersFrom, isDevMode, provideZoneChangeDetection} from "@angular/core";
import {BrowserModule} from "@angular/platform-browser";
import {CoreModule} from "./core/core.module";
import {provideTranslateService} from "@ngx-translate/core";
import {HTTP_INTERCEPTORS} from "@angular/common/http";
import {OAuthModule, OAuthStorage} from "angular-oauth2-oidc";
import {MatSelectModule} from "@angular/material/select";
import {ServiceWorkerModule} from "@angular/service-worker";
import {JwtInterceptor} from "./core/interceptor/jwt.interceptor";
import {provideTranslateHttpLoader} from "@ngx-translate/http-loader";
import {MAT_SNACK_BAR_DEFAULT_OPTIONS} from "@angular/material/snack-bar";
import {provideRouter, RouteReuseStrategy} from "@angular/router";
import {routes} from "./app.routes";
import {provideSwimResultsApi} from "@swimresults/angular";
import {environment} from "../environments/environment";

export function storageFactory(): OAuthStorage {
    return localStorage;
}

export const appConfig = {
    providers: [
        provideZoneChangeDetection(),
        importProvidersFrom(
            BrowserModule,
            CoreModule,
            OAuthModule.forRoot({
                resourceServer: {
                    allowedUrls: [],
                    sendAccessToken: true,
                }
            }),
            MatSelectModule,
            ServiceWorkerModule.register('/assets/service-worker-v1.js', {
                enabled: !isDevMode(),
                // Register the ServiceWorker as soon as the application is stable
                // or after 30 seconds (whichever comes first).
                registrationStrategy: 'registerWhenStable:30000'
            })
        ),
        {provide: HTTP_INTERCEPTORS, useClass: JwtInterceptor, multi: true},
        {provide: OAuthStorage, useFactory: storageFactory},
        {provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: {duration: 2500}},
        provideTranslateService({loader: provideTranslateHttpLoader()}),
        {provide: RouteReuseStrategy, useClass: MeetingRouteReuseStrategy},
        provideRouter(routes),
        // API clients from @swimresults/angular; requests go through HttpClient, so the JwtInterceptor adds the token
        provideSwimResultsApi({apiUrls: environment.api_urls})
    ]
}
