import { createSelector } from '@ngrx/store';
import { tenantsAdapter, tenantsFeature } from './reducer';

const entitySelectors = tenantsAdapter.getSelectors(tenantsFeature.selectTenantsState);

export const selectAllTenants = createSelector(entitySelectors.selectAll, tenants =>
  [...tenants].sort((a, b) => (a?.name || '').localeCompare(b?.name || ''))
);

export const selectTenantsLoading = tenantsFeature.selectLoading;
export const selectTenantsMutationLoading = tenantsFeature.selectMutationLoading;
export const selectTenantsError = tenantsFeature.selectError;
