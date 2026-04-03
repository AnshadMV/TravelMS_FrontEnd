import { createSelector } from '@ngrx/store';
import { permissionsAdapter, permissionsFeature } from './reducer';

const entitySelectors = permissionsAdapter.getSelectors(permissionsFeature.selectPermissionsState);

export const selectAllPermissions = createSelector(
  entitySelectors.selectAll,
  permissions => [...permissions].sort((a, b) => (a?.code || '').localeCompare(b?.code || ''))
);

export const selectPermissionsLoading = permissionsFeature.selectLoading;
export const selectPermissionsMutationLoading = permissionsFeature.selectMutationLoading;
export const selectPermissionsError = permissionsFeature.selectError;
