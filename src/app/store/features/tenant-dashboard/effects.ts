import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, exhaustMap, map, of, switchMap, take, tap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../shared/services/toast.service';
import { AuthActions } from '../auth/actions';
import { TenantDashboardActions } from './actions';
import { selectTenantSelectedStaff } from './selectors';

@Injectable()
export class TenantDashboardEffects {
  private readonly actions$ = inject(Actions);
  private readonly authService = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);
  private readonly store = inject(Store);

  initialize$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.initialize),
      switchMap(() => [TenantDashboardActions.loadDashboard(), TenantDashboardActions.loadStaff()])
    )
  );

  loadDashboard$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadDashboard),
      exhaustMap(() =>
        this.authService.loadProfile().pipe(
          switchMap(response => [
            AuthActions.loadProfileSuccess({ response }),
            TenantDashboardActions.loadDashboardSuccess({ profile: response?.data ?? null })
          ]),
          catchError(error => of(TenantDashboardActions.loadDashboardFailure({ error })))
        )
      )
    )
  );

  loadStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadStaff),
      exhaustMap(() =>
        this.api.get<any[]>('/api/tenant/staff/guides/getAll').pipe(
          switchMap(guidesResponse =>
            this.api.get<any[]>('/api/tenant/staff/travelers/getAll').pipe(
              map(travelersResponse =>
                TenantDashboardActions.loadStaffSuccess({
                  guides: guidesResponse.data || [],
                  travelers: travelersResponse.data || []
                })
              )
            )
          ),
          catchError(error => of(TenantDashboardActions.loadStaffFailure({ error })))
        )
      )
    )
  );

  sendOtp$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.sendOtp),
      exhaustMap(() =>
        this.api.post<{ email: string; expiresOn: string }>('/api/tenant/email/send-otp', {}).pipe(
          map(response => TenantDashboardActions.sendOtpSuccess({ meta: response.data || null, message: response.message })),
          catchError(error => of(TenantDashboardActions.sendOtpFailure({ error })))
        )
      )
    )
  );

  verifyOtp$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.verifyOtp),
      exhaustMap(({ otp }) =>
        this.api.post('/api/tenant/email/verify-otp', { otp }).pipe(
          switchMap(response => [
            TenantDashboardActions.verifyOtpSuccess({ message: response.message }),
            TenantDashboardActions.loadDashboard()
          ]),
          catchError(error => of(TenantDashboardActions.verifyOtpFailure({ error })))
        )
      )
    )
  );

  createStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.createStaff),
      exhaustMap(({ staffType, payload }) => {
        const endpoint = staffType === 'guide'
          ? '/api/tenant/staff/guides/create'
          : '/api/tenant/staff/travelers/create';

        return this.api.post(endpoint, payload).pipe(
          switchMap(response => [
            TenantDashboardActions.createStaffSuccess({ staffType, message: response.message }),
            TenantDashboardActions.setActiveStaffTab({ tab: staffType === 'guide' ? 'guides' : 'travelers' }),
            TenantDashboardActions.loadStaff()
          ]),
          catchError(error => of(TenantDashboardActions.createStaffFailure({ staffType, error })))
        );
      })
    )
  );

  loadStaffDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.loadStaffDetail),
      exhaustMap(({ member }) =>
        this.api.get<any>(`/api/tenant/staff/${member.userId}/staff/getbyId`).pipe(
          map(response => TenantDashboardActions.loadStaffDetailSuccess({ member: response.data })),
          catchError(error => of(TenantDashboardActions.loadStaffDetailFailure({ error })))
        )
      )
    )
  );

  updateStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateStaff),
      exhaustMap(({ userId, payload }) =>
        this.api.patch(`/api/tenant/staff/${userId}/staff/update`, payload).pipe(
          map(response => TenantDashboardActions.updateStaffSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.updateStaffFailure({ error })))
        )
      )
    )
  );

  refreshAfterUpdate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.updateStaffSuccess),
      switchMap(() =>
        this.store.select(selectTenantSelectedStaff).pipe(
          take(1),
          switchMap(member => member?.userId
            ? [TenantDashboardActions.loadStaff(), TenantDashboardActions.loadStaffDetail({ member: { userId: member.userId } })]
            : [TenantDashboardActions.loadStaff()])
        )
      )
    )
  );

  toggleStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.toggleStaff),
      exhaustMap(({ member }) =>
        this.api.put(`/api/tenant/staff/${member.userId}/toggle-active`, {}).pipe(
          map(response => TenantDashboardActions.toggleStaffSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.toggleStaffFailure({ error })))
        )
      )
    )
  );

  deleteStaff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.deleteStaff),
      exhaustMap(({ member }) =>
        this.api.delete(`/api/tenant/staff/${member.userId}/staff/delete`).pipe(
          map(response => TenantDashboardActions.deleteStaffSuccess({ message: response.message })),
          catchError(error => of(TenantDashboardActions.deleteStaffFailure({ error })))
        )
      )
    )
  );

  refreshStaffAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TenantDashboardActions.toggleStaffSuccess, TenantDashboardActions.deleteStaffSuccess),
      switchMap(() => [TenantDashboardActions.loadStaff()])
    )
  );

  sendOtpSuccessToast$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(TenantDashboardActions.sendOtpSuccess),
        tap(({ message }) => this.toast.success('OTP sent', message || 'OTP sent successfully.'))
      ),
    { dispatch: false }
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.verifyOtpSuccess,
          TenantDashboardActions.createStaffSuccess,
          TenantDashboardActions.updateStaffSuccess,
          TenantDashboardActions.toggleStaffSuccess,
          TenantDashboardActions.deleteStaffSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Success', message || 'Tenant dashboard request completed.');
        })
      ),
    { dispatch: false }
  );

  failureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          TenantDashboardActions.loadDashboardFailure,
          TenantDashboardActions.loadStaffFailure,
          TenantDashboardActions.sendOtpFailure,
          TenantDashboardActions.verifyOtpFailure,
          TenantDashboardActions.createStaffFailure,
          TenantDashboardActions.loadStaffDetailFailure,
          TenantDashboardActions.updateStaffFailure,
          TenantDashboardActions.toggleStaffFailure,
          TenantDashboardActions.deleteStaffFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', error?.error?.message || error?.error?.Message || error?.message || 'Tenant dashboard request failed.');
        })
      ),
    { dispatch: false }
  );
}
