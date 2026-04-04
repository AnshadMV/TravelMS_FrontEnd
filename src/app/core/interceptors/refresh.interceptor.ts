import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthActions } from '../../store/features/auth/actions';

// With HttpOnly cookies, refresh endpoint uses cookie-based refresh token.
// On 401, call /api/auth/refresh once, then retry original request.
export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const store = inject(Store);
    const isGoogleOAuthRequest =
        req.url.includes('/api/auth/oauth/google') ||
        req.url.includes('/api/auth/oauth/google/callback');

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (
                error.status === 401 &&
                !isGoogleOAuthRequest &&
                !req.url.includes('/api/auth/login') &&
                !req.url.includes('/api/auth/refresh')
            ) {
                return authService.refresh().pipe(
                    switchMap(() => {
                        // Cookies are refreshed; just retry the original request.
                        return next(req);
                    }),
                    catchError(err => {
                        store.dispatch(AuthActions.sessionExpired());
                        return throwError(() => err);
                    })
                );
            }
            return throwError(() => error);
        })
    );
};
