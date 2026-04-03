import { createSelector } from '@ngrx/store';
import { getDefaultRoute, getRoleNames, isTenantUser } from '../../../core/auth/auth.utils';
import { authFeature } from './reducer';

export const selectAuthUser = authFeature.selectUser;
export const selectAuthLoading = authFeature.selectLoading;
export const selectAuthInitialized = authFeature.selectInitialized;
export const selectAuthError = authFeature.selectError;

export const selectIsAuthenticated = createSelector(
  selectAuthUser,
  user => !!user
);

export const selectAuthRoleNames = createSelector(
  selectAuthUser,
  user => getRoleNames(user)
);

export const selectPrimaryRole = createSelector(
  selectAuthRoleNames,
  roles => roles[0] || null
);

export const selectIsTenantUser = createSelector(
  selectAuthUser,
  user => isTenantUser(user)
);

export const selectDefaultRoute = createSelector(
  selectAuthUser,
  user => getDefaultRoute(user)
);
