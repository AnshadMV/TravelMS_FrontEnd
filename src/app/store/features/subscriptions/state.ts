import { EntityState } from '@ngrx/entity';

export interface SubscriptionsState {
  plans: EntityState<any>;
  tenantSubscriptions: EntityState<any>;
  loadingPlans: boolean;
  loadingTenantSubscriptions: boolean;
  mutationLoading: boolean;
  error: string | null;
}
