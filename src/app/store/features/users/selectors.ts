import { createSelector } from '@ngrx/store';
import { usersAdapter, usersFeature } from './reducer';

const entitySelectors = usersAdapter.getSelectors(usersFeature.selectUsersState);

export const selectAllUsers = createSelector(
  entitySelectors.selectAll,
  users => [...users].sort((a, b) => (a?.email || '').localeCompare(b?.email || ''))
);

export const selectUsersLoading = usersFeature.selectLoading;
export const selectUsersMutationLoading = usersFeature.selectMutationLoading;
export const selectUsersError = usersFeature.selectError;
