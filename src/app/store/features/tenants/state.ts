import { EntityState } from '@ngrx/entity';

export interface TenantsState extends EntityState<any> {
  loading: boolean;
  mutationLoading: boolean;
  error: string | null;
}

export const tenantsInitialUiState = {
  loading: false,
  mutationLoading: false,
  error: null
};
