import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { TenantsActions } from './actions';
import { TenantsState, tenantsInitialUiState } from './state';

export const tenantsAdapter = createEntityAdapter<any>({
  selectId: tenant => tenant.id
});

const initialState: TenantsState = tenantsAdapter.getInitialState(tenantsInitialUiState);

export const tenantsFeature = createFeature({
  name: 'tenants',
  reducer: createReducer(
    initialState,
    on(TenantsActions.loadTenants, state => ({ ...state, loading: true, error: null })),
    on(TenantsActions.loadTenantsSuccess, (state, { tenants }) =>
      tenantsAdapter.setAll(tenants, { ...state, loading: false, error: null })
    ),
    on(TenantsActions.loadTenantsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error: error?.error?.message || error?.message || 'Unable to load tenants.'
    })),
    on(
      TenantsActions.createTenant,
      TenantsActions.toggleTenantActive,
      TenantsActions.updateTenantStatus,
      TenantsActions.deleteTenant,
      state => ({
        ...state,
        mutationLoading: true,
        error: null
      })
    ),
    on(
      TenantsActions.createTenantSuccess,
      TenantsActions.toggleTenantActiveSuccess,
      TenantsActions.updateTenantStatusSuccess,
      TenantsActions.deleteTenantSuccess,
      state => ({
        ...state,
        mutationLoading: false
      })
    ),
    on(
      TenantsActions.createTenantFailure,
      TenantsActions.toggleTenantActiveFailure,
      TenantsActions.updateTenantStatusFailure,
      TenantsActions.deleteTenantFailure,
      (state, { error }) => ({
        ...state,
        mutationLoading: false,
        error: error?.error?.message || error?.message || 'Tenant mutation failed.'
      })
    )
  )
});
