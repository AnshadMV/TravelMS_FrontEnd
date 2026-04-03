import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../shared/services/toast.service';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { UsersActions } from './actions';

@Injectable()
export class UsersEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  loadUsers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.loadUsers),
      exhaustMap(() =>
        this.api.get<any[]>('/api/platform/users/getAll').pipe(
          map(response => UsersActions.loadUsersSuccess({ users: response.data || [] })),
          catchError(error => of(UsersActions.loadUsersFailure({ error })))
        )
      )
    )
  );

  toggleUserActive$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.toggleUserActive),
      exhaustMap(({ userId }) =>
        this.api.put(`/api/platform/users/${userId}/toggle-active`, {}).pipe(
          map(response => UsersActions.toggleUserActiveSuccess({ message: response.message })),
          catchError(error => of(UsersActions.toggleUserActiveFailure({ error })))
        )
      )
    )
  );

  deleteUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.deleteUser),
      exhaustMap(({ userId }) =>
        this.api.delete(`/api/platform/users/${userId}/delete`).pipe(
          map(response => UsersActions.deleteUserSuccess({ message: response.message })),
          catchError(error => of(UsersActions.deleteUserFailure({ error })))
        )
      )
    )
  );

  reloadUsersAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.toggleUserActiveSuccess, UsersActions.deleteUserSuccess),
      switchMap(() => [UsersActions.loadUsers({ force: true })])
    )
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UsersActions.toggleUserActiveSuccess, UsersActions.deleteUserSuccess),
        tap(({ message }) => {
          this.toast.success('Success', message || 'User request completed.');
        })
      ),
    { dispatch: false }
  );

  failureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(UsersActions.loadUsersFailure, UsersActions.toggleUserActiveFailure, UsersActions.deleteUserFailure),
        tap(({ error }) => {
          this.toast.error('Error', error?.error?.message || error?.message || 'User request failed.');
        })
      ),
    { dispatch: false }
  );
}
