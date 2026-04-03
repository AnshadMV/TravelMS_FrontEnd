import { createSelector } from '@ngrx/store';
import { SubscriptionsState } from './state';
import { plansAdapter, subscriptionsFeature, tenantSubscriptionsAdapter } from './reducer';

const planSelectors = plansAdapter.getSelectors((state: SubscriptionsState) => state.plans);
const tenantSubscriptionSelectors = tenantSubscriptionsAdapter.getSelectors((state: SubscriptionsState) => state.tenantSubscriptions);

export const selectAllPlans = createSelector(
  subscriptionsFeature.selectSubscriptionsState,
  state => planSelectors.selectAll(state).sort((a, b) => (a?.name || '').localeCompare(b?.name || ''))
);

export const selectAllTenantSubscriptions = createSelector(
  subscriptionsFeature.selectSubscriptionsState,
  state => tenantSubscriptionSelectors.selectAll(state)
);

export const selectPlansLoading = subscriptionsFeature.selectLoadingPlans;
export const selectTenantSubscriptionsLoading = subscriptionsFeature.selectLoadingTenantSubscriptions;
export const selectSubscriptionsMutationLoading = subscriptionsFeature.selectMutationLoading;
export const selectSubscriptionsError = subscriptionsFeature.selectError;
