import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { getApiErrorMessage } from '../../../core/utils/api-error.utils';
import { UsersActions } from './actions';
import { UsersState } from './state';

export const usersAdapter = createEntityAdapter<any>({
  selectId: user => user.userId || user.id
});

const initialState: UsersState = usersAdapter.getInitialState({
  loading: false,
  mutationLoading: false,
  error: null
});

export const usersFeature = createFeature({
  name: 'users',
  reducer: createReducer(
    initialState,
    on(UsersActions.loadUsers, state => ({ ...state, loading: true, error: null })),
    on(UsersActions.loadUsersSuccess, (state, { users }) => usersAdapter.setAll(users, { ...state, loading: false })),
    on(UsersActions.loadUsersFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error: getApiErrorMessage(error, 'Unable to load users.')
    })),
    on(UsersActions.createUser, UsersActions.updateUser, UsersActions.toggleUserActive, UsersActions.deleteUser, state => ({
      ...state,
      mutationLoading: true,
      error: null
    })),
    on(UsersActions.createUserSuccess, UsersActions.updateUserSuccess, UsersActions.toggleUserActiveSuccess, UsersActions.deleteUserSuccess, state => ({
      ...state,
      mutationLoading: false
    })),
    on(
      UsersActions.createUserFailure,
      UsersActions.updateUserFailure,
      UsersActions.toggleUserActiveFailure,
      UsersActions.deleteUserFailure,
      (state, { error }) => ({
      ...state,
      mutationLoading: false,
      error: getApiErrorMessage(error, 'User mutation failed.')
    }))
  )
});
