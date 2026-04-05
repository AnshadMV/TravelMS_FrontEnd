import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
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
          map(response => UsersActions.loadUsersSuccess({ users: (response.data || []).map(user => normalizePlatformUser(user)) })),
          catchError(error => of(UsersActions.loadUsersFailure({ error })))
        )
      )
    )
  );

  createUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.createUser),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/platform/users/create', payload).pipe(
          map(response => UsersActions.createUserSuccess({ message: response.message, id: response.data })),
          catchError(error => of(UsersActions.createUserFailure({ error })))
        )
      )
    )
  );

  updateUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(UsersActions.updateUser),
      exhaustMap(({ userId, payload }) =>
        this.api.patch(`/api/platform/users/${userId}/update`, payload).pipe(
          map(response => UsersActions.updateUserSuccess({ message: response.message })),
          catchError(error => of(UsersActions.updateUserFailure({ error })))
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
      ofType(
        UsersActions.createUserSuccess,
        UsersActions.updateUserSuccess,
        UsersActions.toggleUserActiveSuccess,
        UsersActions.deleteUserSuccess
      ),
      switchMap(() => [UsersActions.loadUsers({ force: true })])
    )
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          UsersActions.createUserSuccess,
          UsersActions.updateUserSuccess,
          UsersActions.toggleUserActiveSuccess,
          UsersActions.deleteUserSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Success', message || 'User request completed.');
        })
      ),
    { dispatch: false }
  );

  failureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          UsersActions.loadUsersFailure,
          UsersActions.createUserFailure,
          UsersActions.updateUserFailure,
          UsersActions.toggleUserActiveFailure,
          UsersActions.deleteUserFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', getApiErrorMessage(error, 'User request failed.'));
        })
      ),
    { dispatch: false }
  );
}

function normalizePlatformUser(user: any) {
  return {
    ...user,
    id: user?.userId || user?.id,
    userId: user?.userId || user?.id,
    createdDate: user?.createdOn || user?.createdDate,
    lastLoginDate: user?.lastLoginAt || user?.lastLoginDate
  };
}
