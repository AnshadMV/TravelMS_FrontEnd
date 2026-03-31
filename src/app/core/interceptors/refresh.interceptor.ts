import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

// With HttpOnly cookies, refresh endpoint uses cookie-based refresh token.
// On 401, call /api/auth/refresh once, then retry original request.
export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            if (
                error.status === 401 &&
                !req.url.includes('/api/auth/login') &&
                !req.url.includes('/api/auth/refresh')
            ) {
                return authService.refresh().pipe(
                    switchMap(() => {
                        // Cookies are refreshed; just retry the original request.
                        return next(req);
                    }),
                    catchError(err => {
                        authService.clearAndRedirect();
                        return throwError(() => err);
                    })
                );
            }
            return throwError(() => error);
        })
    );
};
