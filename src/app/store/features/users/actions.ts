import { createActionGroup, props } from '@ngrx/store';

export const UsersActions = createActionGroup({
  source: 'Users',
  events: {
    'Load Users': props<{ force?: boolean }>(),
    'Load Users Success': props<{ users: any[] }>(),
    'Load Users Failure': props<{ error: any }>(),
    'Create User': props<{ payload: { email: string; password: string; roleName: string } }>(),
    'Create User Success': props<{ message?: string; id?: string }>(),
    'Create User Failure': props<{ error: any }>(),
    'Update User': props<{ userId: string; payload: { phone: string } }>(),
    'Update User Success': props<{ message?: string }>(),
    'Update User Failure': props<{ error: any }>(),
    'Toggle User Active': props<{ userId: string; email?: string }>(),
    'Toggle User Active Success': props<{ message?: string }>(),
    'Toggle User Active Failure': props<{ error: any }>(),
    'Delete User': props<{ userId: string }>(),
    'Delete User Success': props<{ message?: string }>(),
    'Delete User Failure': props<{ error: any }>()
  }
});
