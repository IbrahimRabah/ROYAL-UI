import { Injectable, inject } from '@angular/core';
import {
  HttpContextToken,
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, throwError } from 'rxjs';

import { ErrorCode } from '../enums/error-code';
import { isApiError } from '../models';
import { GuestTokenService } from '../services/guest-token.service';
import { isGuestTokenScopeUrl } from './guest-scope.util';

export const GUEST_TOKEN_RETRIED = new HttpContextToken<boolean>(() => false);

@Injectable()
export class GuestTokenInterceptor implements HttpInterceptor {
  private readonly guestTokenService = inject(GuestTokenService);

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!isGuestTokenScopeUrl(req.url) || req.headers.has('Authorization')) {
      return next.handle(req);
    }

    // No token yet (a guest's token is cleared after they place an order, and the startup fetch fails if the API
    // was down when the page loaded): fetch one first instead of sending a request the API will reject.
    return this.withGuestToken(req).pipe(
      switchMap((withToken) => next.handle(withToken)),
      catchError((err: unknown) => {
        if (!(err instanceof HttpErrorResponse) || err.status !== 401) {
          return throwError(() => err);
        }

        const code = isApiError(err.error) ? err.error.code : undefined;
        const alreadyRetried = req.context.get(GUEST_TOKEN_RETRIED);
        if (code !== ErrorCode.TOKEN_INVALID || alreadyRetried) {
          return throwError(() => err);
        }

        return this.guestTokenService.refresh().pipe(
          switchMap((token) => {
            const retriedReq = req.clone({
              setHeaders: token ? { 'X-Guest-Token': token } : {},
              context: req.context.set(GUEST_TOKEN_RETRIED, true),
            });
            return next.handle(retriedReq);
          }),
        );
      }),
    );
  }

  private withGuestToken(req: HttpRequest<unknown>): Observable<HttpRequest<unknown>> {
    const existing = this.guestTokenService.getToken();
    const token$ = existing ? of(existing) : this.guestTokenService.ensureToken();
    return token$.pipe(map((token) => (token ? req.clone({ setHeaders: { 'X-Guest-Token': token } }) : req)));
  }
}
