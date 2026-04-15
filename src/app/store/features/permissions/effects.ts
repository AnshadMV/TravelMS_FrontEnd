import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { ToastService } from '../../../shared/services/toast.service';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { PermissionsActions } from './actions';
import { Permission } from './state';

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
          map(response => PermissionsActions.loadPermissionsSuccess({ permissions: (response.data || []).map(permission => normalizePermission(permission)) })),
          catchError(error => of(PermissionsActions.loadPermissionsFailure({ error })))
        )
      )
    )
  );

  createPermission$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.createPermission),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/platform/permissions/create', payload).pipe(
          map(response => PermissionsActions.createPermissionSuccess({ message: response.message, id: response.data })),
          catchError(error => of(PermissionsActions.createPermissionFailure({ error })))
        )
      )
    )
  );

  updatePermission$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.updatePermission),
      exhaustMap(({ permissionId, payload }) =>
        this.api.patch(`/api/platform/permissions/${permissionId}/update`, payload).pipe(
          map(response => PermissionsActions.updatePermissionSuccess({ message: response.message })),
          catchError(error => of(PermissionsActions.updatePermissionFailure({ error })))
        )
      )
    )
  );

  togglePermission$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PermissionsActions.togglePermission),
      exhaustMap(({ permissionId }) =>
        this.api.put(`/api/platform/permissions/${permissionId}/toggle`, {}).pipe(
          map(response => PermissionsActions.togglePermissionSuccess({ message: response.message })),
          catchError(error => of(PermissionsActions.togglePermissionFailure({ error })))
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
      ofType(
        PermissionsActions.createPermissionSuccess,
        PermissionsActions.updatePermissionSuccess,
        PermissionsActions.togglePermissionSuccess,
        PermissionsActions.deletePermissionSuccess
      ),
      switchMap(() => [PermissionsActions.loadPermissions({ force: true })])
    )
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          PermissionsActions.createPermissionSuccess,
          PermissionsActions.updatePermissionSuccess,
          PermissionsActions.togglePermissionSuccess,
          PermissionsActions.deletePermissionSuccess
        ),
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
          PermissionsActions.createPermissionFailure,
          PermissionsActions.updatePermissionFailure,
          PermissionsActions.togglePermissionFailure,
          PermissionsActions.deletePermissionFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', getApiErrorMessage(error, 'Permission request failed.'));
        })
      ),
    { dispatch: false }
  );
}

function normalizePermission(permission: any): Permission {
  return {
    ...permission,
    id: permission?.id || permission?.permissionId || permission?.code,
    code: permission?.code || '',
    description: permission?.description || '',
    controllerName: permission?.controllerName || '',
    actionName: permission?.actionName || '',
    httpMethod: String(permission?.httpMethod || '').toUpperCase(),
    isActive: permission?.isActive ?? permission?.active ?? true,
    assignedRolesCount: Number(permission?.assignedRolesCount ?? permission?.roleCount ?? permission?.rolesCount ?? 0)
  };
}
