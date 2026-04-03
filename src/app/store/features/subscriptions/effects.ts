import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../shared/services/toast.service';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { SubscriptionsActions } from './actions';

@Injectable()
export class SubscriptionsEffects {
  private readonly actions$ = inject(Actions);
  private readonly api = inject(ApiService);
  private readonly toast = inject(ToastService);

  loadPlans$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.loadPlans),
      exhaustMap(() =>
        this.api.get<any[]>('/api/platform/plans/getAll').pipe(
          map(response => SubscriptionsActions.loadPlansSuccess({ plans: response.data || [] })),
          catchError(error => of(SubscriptionsActions.loadPlansFailure({ error })))
        )
      )
    )
  );

  loadTenantSubscriptions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.loadTenantSubscriptions),
      exhaustMap(() =>
        this.api.get<any[]>('/api/platform/tenants/getBySubscriptions').pipe(
          map(response => {
            const subscriptions = (response.data || []).map(subscription => {
              const end = subscription?.endDate ? new Date(subscription.endDate).getTime() : 0;
              const daysRemaining = subscription?.daysRemaining ?? (end ? Math.max(0, Math.ceil((end - Date.now()) / 86400000)) : 0);

              return {
                ...subscription,
                daysRemaining,
                statusLabel: subscription?.statusLabel || (daysRemaining > 0 ? 'Active' : 'Expired')
              };
            });

            return SubscriptionsActions.loadTenantSubscriptionsSuccess({ subscriptions });
          }),
          catchError(error => of(SubscriptionsActions.loadTenantSubscriptionsFailure({ error })))
        )
      )
    )
  );

  togglePlanStatus$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.togglePlanStatus),
      exhaustMap(({ planId }) =>
        this.api.put(`/api/platform/plans/${planId}/toggle-status`, {}).pipe(
          map(response => SubscriptionsActions.togglePlanStatusSuccess({ message: response.message })),
          catchError(error => of(SubscriptionsActions.togglePlanStatusFailure({ error })))
        )
      )
    )
  );

  deletePlan$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.deletePlan),
      exhaustMap(({ planId }) =>
        this.api.delete(`/api/platform/plans/${planId}/delete`).pipe(
          map(response => SubscriptionsActions.deletePlanSuccess({ message: response.message })),
          catchError(error => of(SubscriptionsActions.deletePlanFailure({ error })))
        )
      )
    )
  );

  cancelTenantSubscription$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.cancelTenantSubscription),
      exhaustMap(({ tenantId }) =>
        this.api.put(`/api/platform/tenants/${tenantId}/subscription/cancel`, {}).pipe(
          map(response => SubscriptionsActions.cancelTenantSubscriptionSuccess({ message: response.message })),
          catchError(error => of(SubscriptionsActions.cancelTenantSubscriptionFailure({ error })))
        )
      )
    )
  );

  reloadPlansAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.togglePlanStatusSuccess, SubscriptionsActions.deletePlanSuccess),
      switchMap(() => [SubscriptionsActions.loadPlans({ force: true })])
    )
  );

  reloadTenantSubscriptionsAfterMutation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.cancelTenantSubscriptionSuccess),
      switchMap(() => [SubscriptionsActions.loadTenantSubscriptions({ force: true })])
    )
  );

  successToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          SubscriptionsActions.togglePlanStatusSuccess,
          SubscriptionsActions.deletePlanSuccess,
          SubscriptionsActions.cancelTenantSubscriptionSuccess
        ),
        tap(({ message }) => {
          this.toast.success('Success', message || 'Subscription request completed.');
        })
      ),
    { dispatch: false }
  );

  failureToasts$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          SubscriptionsActions.loadPlansFailure,
          SubscriptionsActions.loadTenantSubscriptionsFailure,
          SubscriptionsActions.togglePlanStatusFailure,
          SubscriptionsActions.deletePlanFailure,
          SubscriptionsActions.cancelTenantSubscriptionFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', error?.error?.message || error?.message || 'Subscription request failed.');
        })
      ),
    { dispatch: false }
  );
}
