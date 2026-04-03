import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { PermissionsActions } from './actions';
import { PermissionsState } from './state';

export const permissionsAdapter = createEntityAdapter<any>({
  selectId: permission => permission.id
});

const initialState: PermissionsState = permissionsAdapter.getInitialState({
  loading: false,
  mutationLoading: false,
  error: null
});

export const permissionsFeature = createFeature({
  name: 'permissions',
  reducer: createReducer(
    initialState,
    on(PermissionsActions.loadPermissions, state => ({ ...state, loading: true, error: null })),
    on(PermissionsActions.loadPermissionsSuccess, (state, { permissions }) =>
      permissionsAdapter.setAll(permissions, { ...state, loading: false })
    ),
    on(PermissionsActions.loadPermissionsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error: error?.error?.message || error?.message || 'Unable to load permissions.'
    })),
    on(PermissionsActions.togglePermissionActive, PermissionsActions.deletePermission, state => ({
      ...state,
      mutationLoading: true,
      error: null
    })),
    on(PermissionsActions.togglePermissionActiveSuccess, PermissionsActions.deletePermissionSuccess, state => ({
      ...state,
      mutationLoading: false
    })),
    on(PermissionsActions.togglePermissionActiveFailure, PermissionsActions.deletePermissionFailure, (state, { error }) => ({
      ...state,
      mutationLoading: false,
      error: error?.error?.message || error?.message || 'Permission mutation failed.'
    }))
  )
});
