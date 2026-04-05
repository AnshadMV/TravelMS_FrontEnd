import { createFeature, createReducer, on } from '@ngrx/store';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { AuthActions } from './actions';
import { initialAuthState } from './state';

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer(
    initialAuthState,
    on(AuthActions.loadProfile, AuthActions.login, AuthActions.googleLogin, AuthActions.refreshSession, state => ({
      ...state,
      loading: true,
      error: null
    })),
    on(AuthActions.loadProfileSuccess, AuthActions.loginSuccess, (state, { response }) => ({
      ...state,
      user: response?.data ?? null,
      loading: false,
      initialized: true,
      error: null
    })),
    on(AuthActions.loadProfileFailure, (state, { suppressError, error }) => ({
      ...state,
      user: null,
      loading: false,
      initialized: true,
      error: suppressError ? null : getApiErrorMessage(error, 'Unable to load session.')
    })),
    on(AuthActions.loginFailure, (state, { error }) => ({
      ...state,
      user: null,
      loading: false,
      initialized: true,
      error: getApiErrorMessage(error, 'Login failed.')
    })),
    on(AuthActions.logout, state => ({
      ...state,
      loading: true,
      error: null
    })),
    on(AuthActions.logoutSuccess, AuthActions.logoutFailure, AuthActions.refreshSessionFailure, AuthActions.sessionExpired, state => ({
      ...state,
      user: null,
      loading: false,
      initialized: true,
      error: null
    })),
    on(AuthActions.clearError, state => ({
      ...state,
      error: null
    }))
  )
});

export const {
  name: authFeatureKey,
  reducer: authReducer,
  selectAuthState,
  selectUser,
  selectLoading,
  selectInitialized,
  selectError
} = authFeature;
