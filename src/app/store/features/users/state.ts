import { EntityState } from '@ngrx/entity';

export interface UsersState extends EntityState<any> {
  loading: boolean;
  mutationLoading: boolean;
  error: string | null;
}
