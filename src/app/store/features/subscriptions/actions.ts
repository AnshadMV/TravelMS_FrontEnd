import { createActionGroup, props } from '@ngrx/store';

export const SubscriptionsActions = createActionGroup({
  source: 'Subscriptions',
  events: {
    'Load Plans': props<{ force?: boolean }>(),
    'Load Plans Success': props<{ plans: any[] }>(),
    'Load Plans Failure': props<{ error: any }>(),
    'Load Tenant Subscriptions': props<{ force?: boolean }>(),
    'Load Tenant Subscriptions Success': props<{ subscriptions: any[] }>(),
    'Load Tenant Subscriptions Failure': props<{ error: any }>(),
    'Toggle Plan Status': props<{ planId: string; planName?: string }>(),
    'Toggle Plan Status Success': props<{ message?: string }>(),
    'Toggle Plan Status Failure': props<{ error: any }>(),
    'Delete Plan': props<{ planId: string }>(),
    'Delete Plan Success': props<{ message?: string }>(),
    'Delete Plan Failure': props<{ error: any }>(),
    'Cancel Tenant Subscription': props<{ tenantId: string }>(),
    'Cancel Tenant Subscription Success': props<{ message?: string }>(),
    'Cancel Tenant Subscription Failure': props<{ error: any }>()
  }
});
