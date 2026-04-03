import { createActionGroup, props } from '@ngrx/store';

export const TenantsActions = createActionGroup({
  source: 'Tenants',
  events: {
    'Load Tenants': props<{ force?: boolean }>(),
    'Load Tenants Success': props<{ tenants: any[] }>(),
    'Load Tenants Failure': props<{ error: any }>(),
    'Create Tenant': props<{ formData: FormData }>(),
    'Create Tenant Success': props<{ message?: string }>(),
    'Create Tenant Failure': props<{ error: any }>(),
    'Toggle Tenant Active': props<{ tenantId: string }>(),
    'Toggle Tenant Active Success': props<{ message?: string }>(),
    'Toggle Tenant Active Failure': props<{ error: any }>(),
    'Update Tenant Status': props<{ tenantId: string; statusId: number }>(),
    'Update Tenant Status Success': props<{ message?: string }>(),
    'Update Tenant Status Failure': props<{ error: any }>(),
    'Delete Tenant': props<{ tenantId: string }>(),
    'Delete Tenant Success': props<{ message?: string }>(),
    'Delete Tenant Failure': props<{ error: any }>()
  }
});
