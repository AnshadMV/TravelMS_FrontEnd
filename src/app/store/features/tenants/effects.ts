import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../shared/services/toast.service';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { TenantsActions } from './actions';

@Injectable()
export class TenantsEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  loadTenants$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantsActions.loadTenants),
      exhaustMap(() =>
        this.api.get<any[]>('/api/platform/tenants/getAll').pipe(
          map(response => TenantsActions.loadTenantsSuccess({ tenants: response.data || [] })),
          catchError(error => of(TenantsActions.loadTenantsFailure({ error })))
        )
      )
    )
  );

  createTenant$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantsActions.createTenant),
      exhaustMap(({ formData }) =>
        this.api.post('/api/platform/tenants/create', formData).pipe(
          map(response => TenantsActions.createTenantSuccess({ message: response.message })),
          catchError(error => of(TenantsActions.createTenantFailure({ error })))
        )
      )
    )
  );

  toggleTenantActive$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantsActions.toggleTenantActive),
      exhaustMap(({ tenantId }) =>
        this.api.put(`/api/platform/tenants/${tenantId}/toggle-active`, {}).pipe(
          map(response => TenantsActions.toggleTenantActiveSuccess({ message: response.message })),
          catchError(error => of(TenantsActions.toggleTenantActiveFailure({ error })))
        )
      )
    )
  );

  updateTenantStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantsActions.updateTenantStatus),
      exhaustMap(({ tenantId, statusId }) =>
        this.api.put(`/api/platform/tenants/${tenantId}/status`, { statusId }).pipe(
          map(response => TenantsActions.updateTenantStatusSuccess({ message: response.message })),
          catchError(error => of(TenantsActions.updateTenantStatusFailure({ error })))
        )
      )
    )
  );

  deleteTenant$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantsActions.deleteTenant),
      exhaustMap(({ tenantId }) =>
        this.api.delete(`/api/platform/tenants/${tenantId}/delete`).pipe(
          map(response => TenantsActions.deleteTenantSuccess({ message: response.message })),
          catchError(error => of(TenantsActions.deleteTenantFailure({ error })))
        )
      )
    )
  );

  reloadAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        TenantsActions.createTenantSuccess,
        TenantsActions.toggleTenantActiveSuccess,
        TenantsActions.updateTenantStatusSuccess,
        TenantsActions.deleteTenantSuccess
      ),
      switchMap(() => [TenantsActions.loadTenants({ force: true })])
    )
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantsActions.createTenantSuccess,
          TenantsActions.toggleTenantActiveSuccess,
          TenantsActions.updateTenantStatusSuccess,
          TenantsActions.deleteTenantSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Success', message || 'Tenant request completed.');
        })
      ),
    { dispatch: false }
  );

  failureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantsActions.loadTenantsFailure,
          TenantsActions.createTenantFailure,
          TenantsActions.toggleTenantActiveFailure,
          TenantsActions.updateTenantStatusFailure,
          TenantsActions.deleteTenantFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', error?.error?.message || error?.message || 'Tenant request failed.');
        })
      ),
    { dispatch: false }
  );
}
