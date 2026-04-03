import { createActionGroup, props } from '@ngrx/store';

export const PermissionsActions = createActionGroup({
  source: 'Permissions',
  events: {
    'Load Permissions': props<{ force?: boolean }>(),
    'Load Permissions Success': props<{ permissions: any[] }>(),
    'Load Permissions Failure': props<{ error: any }>(),
    'Toggle Permission Active': props<{ permissionId: string; code?: string }>(),
    'Toggle Permission Active Success': props<{ message?: string }>(),
    'Toggle Permission Active Failure': props<{ error: any }>(),
    'Delete Permission': props<{ permissionId: string }>(),
    'Delete Permission Success': props<{ message?: string }>(),
    'Delete Permission Failure': props<{ error: any }>()
  }
});
