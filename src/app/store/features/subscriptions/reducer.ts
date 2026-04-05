import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { SubscriptionsActions } from './actions';
import { SubscriptionsState } from './state';

export const plansAdapter = createEntityAdapter<any>({
  selectId: plan => plan.id
});

export const tenantSubscriptionsAdapter = createEntityAdapter<any>({
  selectId: subscription => subscription.tenantId || subscription.id
});

const initialState: SubscriptionsState = {
  plans: plansAdapter.getInitialState(),
  tenantSubscriptions: tenantSubscriptionsAdapter.getInitialState(),
  loadingPlans: false,
  loadingTenantSubscriptions: false,
  mutationLoading: false,
  error: null
};

export const subscriptionsFeature = createFeature({
  name: 'subscriptions',
  reducer: createReducer(
    initialState,
    on(SubscriptionsActions.loadPlans, state => ({ ...state, loadingPlans: true, error: null })),
    on(SubscriptionsActions.loadPlansSuccess, (state, { plans }) => ({
      ...state,
      plans: plansAdapter.setAll(plans, state.plans),
      loadingPlans: false
    })),
    on(SubscriptionsActions.loadPlansFailure, (state, { error }) => ({
      ...state,
      loadingPlans: false,
      error: getApiErrorMessage(error, 'Unable to load plans.')
    })),
    on(SubscriptionsActions.loadTenantSubscriptions, state => ({
      ...state,
      loadingTenantSubscriptions: true,
      error: null
    })),
    on(SubscriptionsActions.loadTenantSubscriptionsSuccess, (state, { subscriptions }) => ({
      ...state,
      tenantSubscriptions: tenantSubscriptionsAdapter.setAll(subscriptions, state.tenantSubscriptions),
      loadingTenantSubscriptions: false
    })),
    on(SubscriptionsActions.loadTenantSubscriptionsFailure, (state, { error }) => ({
      ...state,
      loadingTenantSubscriptions: false,
      error: getApiErrorMessage(error, 'Unable to load tenant subscriptions.')
    })),
    on(
      SubscriptionsActions.createPlan,
      SubscriptionsActions.updatePlan,
      SubscriptionsActions.togglePlanStatus,
      SubscriptionsActions.deletePlan,
      SubscriptionsActions.cancelTenantSubscription,
      state => ({
        ...state,
        mutationLoading: true,
        error: null
      })
    ),
    on(
      SubscriptionsActions.createPlanSuccess,
      SubscriptionsActions.updatePlanSuccess,
      SubscriptionsActions.togglePlanStatusSuccess,
      SubscriptionsActions.deletePlanSuccess,
      SubscriptionsActions.cancelTenantSubscriptionSuccess,
      state => ({
        ...state,
        mutationLoading: false
      })
    ),
    on(
      SubscriptionsActions.createPlanFailure,
      SubscriptionsActions.updatePlanFailure,
      SubscriptionsActions.togglePlanStatusFailure,
      SubscriptionsActions.deletePlanFailure,
      SubscriptionsActions.cancelTenantSubscriptionFailure,
      (state, { error }) => ({
        ...state,
        mutationLoading: false,
        error: getApiErrorMessage(error, 'Subscription mutation failed.')
      })
    )
  )
});
