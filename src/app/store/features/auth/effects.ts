import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, exhaustMap, map, of, tap, withLatestFrom } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { ToastService } from '../../../shared/services/toast.service';
import { AuthActions } from './actions';
import { selectDefaultRoute } from './selectors';

@Injectable()
export class AuthEffects {
  private readonly actions$ = inject(Actions);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly store = inject(Store);

  loadProfile$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.loadProfile),
      exhaustMap(({ redirectToLogin, suppressError }) =>
        this.authService.loadProfile().pipe(
          map(response => AuthActions.loadProfileSuccess({ response })),
          catchError(error => of(AuthActions.loadProfileFailure({ error, redirectToLogin, suppressError })))
        )
      )
    )
  );

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.login),
      exhaustMap(({ credentials }) =>
        this.authService.login(credentials).pipe(
          map(response => AuthActions.loginSuccess({ response })),
          catchError(error => of(AuthActions.loginFailure({ error })))
        )
      )
    )
  );

  googleLogin$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.googleLogin),
      exhaustMap(({ code }) =>
        this.authService.loginWithGoogle(code).pipe(
          map(response => AuthActions.loginSuccess({ response })),
          catchError(error => of(AuthActions.loginFailure({ error })))
        )
      )
    )
  );

  loginSuccessNavigate$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginSuccess),
        withLatestFrom(this.store.select(selectDefaultRoute)),
        tap(([, route]) => {
          void this.router.navigate([route]);
        })
      ),
    { dispatch: false }
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.logout),
      exhaustMap(() =>
        this.authService.logout().pipe(
          map(() => AuthActions.logoutSuccess()),
          catchError(error => of(AuthActions.logoutFailure({ error })))
        )
      )
    )
  );

  refreshSession$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AuthActions.refreshSession),
      exhaustMap(() =>
        this.authService.refresh().pipe(
          map(() => AuthActions.loadProfile({ suppressError: true })),
          catchError(error => of(AuthActions.refreshSessionFailure({ error })))
        )
      )
    )
  );

  redirectOnUnauthorized$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loadProfileFailure),
        tap(({ redirectToLogin }) => {
          if (redirectToLogin) {
            void this.router.navigate(['/login']);
          }
        })
      ),
    { dispatch: false }
  );

  handleExpiredSession$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.logoutSuccess, AuthActions.logoutFailure, AuthActions.refreshSessionFailure, AuthActions.sessionExpired),
        tap(() => this.authService.clearAndRedirect())
      ),
    { dispatch: false }
  );

  showLoginFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AuthActions.loginFailure),
        tap(({ error }) => {
          this.toast.error('Login failed', getApiErrorMessage(error, 'Invalid credentials.'));
        })
      ),
    { dispatch: false }
  );
}
