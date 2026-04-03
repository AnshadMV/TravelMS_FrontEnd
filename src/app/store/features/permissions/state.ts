import { EntityState } from '@ngrx/entity';

export interface PermissionsState extends EntityState<any> {
  loading: boolean;
  mutationLoading: boolean;
  error: string | null;
}
