import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { PermissionsActions } from './actions';
import { Permission, PermissionsState } from './state';

export const permissionsAdapter = createEntityAdapter<Permission>({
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
      permissionsAdapter.setAll(permissions, { ...state, loading: false, error: null })
    ),
    on(PermissionsActions.loadPermissionsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error: error?.error?.message || error?.message || 'Unable to load permissions.'
    })),
    on(
      PermissionsActions.createPermission,
      PermissionsActions.updatePermission,
      PermissionsActions.togglePermission,
      PermissionsActions.deletePermission,
      state => ({
      ...state,
      mutationLoading: true,
      error: null
    })),
    on(
      PermissionsActions.createPermissionSuccess,
      PermissionsActions.updatePermissionSuccess,
      PermissionsActions.togglePermissionSuccess,
      PermissionsActions.deletePermissionSuccess,
      state => ({
      ...state,
      mutationLoading: false
    })),
    on(
      PermissionsActions.createPermissionFailure,
      PermissionsActions.updatePermissionFailure,
      PermissionsActions.togglePermissionFailure,
      PermissionsActions.deletePermissionFailure,
      (state, { error }) => ({
      ...state,
      mutationLoading: false,
      error: error?.error?.message || error?.message || 'Permission mutation failed.'
    }))
  )
});
