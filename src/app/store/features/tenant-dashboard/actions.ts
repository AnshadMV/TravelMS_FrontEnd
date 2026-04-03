import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const TenantDashboardActions = createActionGroup({
  source: 'Tenant Dashboard',
  events: {
    'Initialize': emptyProps(),
    'Load Dashboard': emptyProps(),
    'Load Dashboard Success': props<{ profile: any | null }>(),
    'Load Dashboard Failure': props<{ error: any }>(),
    'Sync Profile': props<{ profile: any | null }>(),
    'Load Staff': emptyProps(),
    'Load Staff Success': props<{ guides: any[]; travelers: any[] }>(),
    'Load Staff Failure': props<{ error: any }>(),
    'Set Active Staff Tab': props<{ tab: 'guides' | 'travelers' }>(),
    'Send Otp': emptyProps(),
    'Send Otp Success': props<{ meta: { email: string; expiresOn: string } | null; message?: string }>(),
    'Send Otp Failure': props<{ error: any }>(),
    'Verify Otp': props<{ otp: string }>(),
    'Verify Otp Success': props<{ message?: string }>(),
    'Verify Otp Failure': props<{ error: any }>(),
    'Create Staff': props<{ staffType: 'guide' | 'traveler'; payload: any }>(),
    'Create Staff Success': props<{ staffType: 'guide' | 'traveler'; message?: string }>(),
    'Create Staff Failure': props<{ staffType: 'guide' | 'traveler'; error: any }>(),
    'Load Staff Detail': props<{ member: any }>(),
    'Load Staff Detail Success': props<{ member: any }>(),
    'Load Staff Detail Failure': props<{ error: any }>(),
    'Update Staff': props<{ userId: string; payload: any }>(),
    'Update Staff Success': props<{ message?: string }>(),
    'Update Staff Failure': props<{ error: any }>(),
    'Toggle Staff': props<{ member: any }>(),
    'Toggle Staff Success': props<{ message?: string }>(),
    'Toggle Staff Failure': props<{ error: any }>(),
    'Delete Staff': props<{ member: any }>(),
    'Delete Staff Success': props<{ message?: string }>(),
    'Delete Staff Failure': props<{ error: any }>(),
    'Close Staff Modal': emptyProps()
  }
});
