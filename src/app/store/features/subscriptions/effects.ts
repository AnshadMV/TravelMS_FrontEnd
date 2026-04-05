import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ApiService } from '../../../core/services/api.service';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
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
          map(response => SubscriptionsActions.loadPlansSuccess({ plans: (response.data || []).map(plan => normalizePlan(plan)) })),
          catchError(error => of(SubscriptionsActions.loadPlansFailure({ error })))
        )
      )
    )
  );

  createPlan$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.createPlan),
      exhaustMap(({ payload }) =>
        this.api.post<string>('/api/platform/plans/create', payload).pipe(
          map(response => SubscriptionsActions.createPlanSuccess({ message: response.message, id: response.data })),
          catchError(error => of(SubscriptionsActions.createPlanFailure({ error })))
        )
      )
    )
  );

  updatePlan$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SubscriptionsActions.updatePlan),
      exhaustMap(({ planId, payload }) =>
        this.api.patch(`/api/platform/plans/${planId}/update`, payload).pipe(
          map(response => SubscriptionsActions.updatePlanSuccess({ message: response.message })),
          catchError(error => of(SubscriptionsActions.updatePlanFailure({ error })))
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
              const details = subscription?.subscription || {};
              const endSource = details?.planEndOn || details?.endDate;
              const end = endSource ? new Date(endSource).getTime() : 0;
              const daysRemaining = details?.daysRemaining ?? (end ? Math.max(0, Math.ceil((end - Date.now()) / 86400000)) : 0);

              return {
                ...subscription,
                subscriptionId: details?.id,
                planName: details?.planName,
                priceMonthly: details?.priceMonthly,
                priceYearly: details?.priceYearly,
                durationDays: details?.durationDays,
                startDate: details?.startDate,
                endDate: endSource,
                autoRenew: details?.autoRenew,
                isSubscriptionActive: details?.isActive,
                daysRemaining,
                statusLabel: details?.status || subscription?.statusLabel || (daysRemaining > 0 ? 'Active' : 'Expired')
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
      ofType(
        SubscriptionsActions.createPlanSuccess,
        SubscriptionsActions.updatePlanSuccess,
        SubscriptionsActions.togglePlanStatusSuccess,
        SubscriptionsActions.deletePlanSuccess
      ),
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
          SubscriptionsActions.createPlanSuccess,
          SubscriptionsActions.updatePlanSuccess,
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
          SubscriptionsActions.createPlanFailure,
          SubscriptionsActions.updatePlanFailure,
          SubscriptionsActions.loadTenantSubscriptionsFailure,
          SubscriptionsActions.togglePlanStatusFailure,
          SubscriptionsActions.deletePlanFailure,
          SubscriptionsActions.cancelTenantSubscriptionFailure
        ),
        tap(({ error }) => {
          this.toast.error('Error', getApiErrorMessage(error, 'Subscription request failed.'));
        })
      ),
    { dispatch: false }
  );
}

function normalizePlan(plan: any) {
  const featureMap = parsePlanFeatures(plan?.featuresJson);

  return {
    ...plan,
    featuresJson: featureMap,
    featureNames: Object.entries(featureMap)
      .filter(([, enabled]) => !!enabled)
      .map(([feature]) => feature),
    activeTenantCount: Number(plan?.activeTenantCount ?? 0)
  };
}

function parsePlanFeatures(value: unknown): Record<string, boolean> {
  if (!value) {
    return {};
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return isRecord(parsed) ? toBooleanRecord(parsed) : {};
    } catch {
      return {};
    }
  }

  return isRecord(value) ? toBooleanRecord(value) : {};
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toBooleanRecord(value: Record<string, unknown>): Record<string, boolean> {
  return Object.entries(value).reduce<Record<string, boolean>>((result, [key, enabled]) => {
    result[key] = !!enabled;
    return result;
  }, {});
}
