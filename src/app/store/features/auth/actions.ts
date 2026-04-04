import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const AuthActions = createActionGroup({
  source: 'Auth',
  events: {
    'Load Profile': props<{ redirectToLogin?: boolean; suppressError?: boolean }>(),
    'Load Profile Success': props<{ response: any }>(),
    'Load Profile Failure': props<{ error: any; redirectToLogin?: boolean; suppressError?: boolean }>(),
    'Login': props<{ credentials: { email: string; password: string } }>(),
    'Google Login': props<{ code: string }>(),
    'Login Success': props<{ response: any }>(),
    'Login Failure': props<{ error: any }>(),
    'Logout': emptyProps(),
    'Logout Success': emptyProps(),
    'Logout Failure': props<{ error: any }>(),
    'Refresh Session': emptyProps(),
    'Refresh Session Failure': props<{ error: any }>(),
    'Session Expired': emptyProps(),
    'Clear Error': emptyProps()
  }
});
