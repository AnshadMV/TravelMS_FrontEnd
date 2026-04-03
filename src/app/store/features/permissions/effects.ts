import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../shared/services/toast.service';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { PermissionsActions } from './actions';

@Injectable()
export class PermissionsEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  loadPermissions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.loadPermissions),
      exhaustMap(() =>
        this.api.get<any[]>('/api/platform/permissions/getAll').pipe(
          map(response => PermissionsActions.loadPermissionsSuccess({ permissions: response.data || [] })),
          catchError(error => of(PermissionsActions.loadPermissionsFailure({ error })))
        )
      )
    )
  );

  togglePermissionActive$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.togglePermissionActive),
      exhaustMap(({ permissionId }) =>
        this.api.put(`/api/platform/permissions/${permissionId}/toggle-active`, {}).pipe(
          map(response => PermissionsActions.togglePermissionActiveSuccess({ message: response.message })),
          catchError(error => of(PermissionsActions.togglePermissionActiveFailure({ error })))
        )
      )
    )
  );

  deletePermission$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.deletePermission),
      exhaustMap(({ permissionId }) =>
        this.api.delete(`/api/platform/permissions/${permissionId}/delete`).pipe(
          map(response => PermissionsActions.deletePermissionSuccess({ message: response.message })),
          catchError(error => of(PermissionsActions.deletePermissionFailure({ error })))
        )
      )
    )
  );

  reloadPermissionsAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.togglePermissionActiveSuccess, PermissionsActions.deletePermissionSuccess),
      switchMap(() => [PermissionsActions.loadPermissions({ force: true })])
    )
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PermissionsActions.togglePermissionActiveSuccess, PermissionsActions.deletePermissionSuccess),
        tap(({ message }) => {
          this.toast.success('Success', message || 'Permission request completed.');
        })
      ),
    { dispatch: false }
  );

  failureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          PermissionsActions.loadPermissionsFailure,
          PermissionsActions.togglePermissionActiveFailure,
          PermissionsActions.deletePermissionFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', error?.error?.message || error?.message || 'Permission request failed.');
        })
      ),
    { dispatch: false }
  );
}
