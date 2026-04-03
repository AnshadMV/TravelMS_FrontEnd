import { createEntityAdapter } from '@ngrx/entity';
import { createFeature, createReducer, on } from '@ngrx/store';
import { UsersActions } from './actions';
import { UsersState } from './state';

export const usersAdapter = createEntityAdapter<any>({
  selectId: user => user.id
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
      error: error?.error?.message || error?.message || 'Unable to load users.'
    })),
    on(UsersActions.toggleUserActive, UsersActions.deleteUser, state => ({
      ...state,
      mutationLoading: true,
      error: null
    })),
    on(UsersActions.toggleUserActiveSuccess, UsersActions.deleteUserSuccess, state => ({
      ...state,
      mutationLoading: false
    })),
    on(UsersActions.toggleUserActiveFailure, UsersActions.deleteUserFailure, (state, { error }) => ({
      ...state,
      mutationLoading: false,
      error: error?.error?.message || error?.message || 'User mutation failed.'
    }))
  )
});
