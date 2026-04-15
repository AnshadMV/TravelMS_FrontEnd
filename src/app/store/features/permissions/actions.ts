import { createActionGroup, props } from '@ngrx/store';
import { CreatePermissionPayload, Permission, UpdatePermissionPayload } from './state';

export const PermissionsActions = createActionGroup({
  source: 'Permissions',
  events: {
    'Load Permissions': props<{ force?: boolean }>(),
    'Load Permissions Success': props<{ permissions: Permission[] }>(),
    'Load Permissions Failure': props<{ error: any }>(),
    'Create Permission': props<{ payload: CreatePermissionPayload }>(),
    'Create Permission Success': props<{ message?: string; id?: string }>(),
    'Create Permission Failure': props<{ error: any }>(),
    'Update Permission': props<{ permissionId: string; payload: UpdatePermissionPayload }>(),
    'Update Permission Success': props<{ message?: string }>(),
    'Update Permission Failure': props<{ error: any }>(),
    'Toggle Permission': props<{ permissionId: string; code?: string }>(),
    'Toggle Permission Success': props<{ message?: string }>(),
    'Toggle Permission Failure': props<{ error: any }>(),
    'Delete Permission': props<{ permissionId: string }>(),
    'Delete Permission Success': props<{ message?: string }>(),
    'Delete Permission Failure': props<{ error: any }>()
  }
});
