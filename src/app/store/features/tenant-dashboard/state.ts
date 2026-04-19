import { EntityState } from '@ngrx/entity';
import {
  EmailOtpDelivery,
  EmployeeDetail,
  EmployeeSummary,
  AttendanceRecord,
  PayrollRecord,
  StaffDetail,
  StaffSummary,
  TenantPackageDetail,
  TenantPackageSummary,
  TenantTheme,
  TenantUiScale,
  TravelerDetail,
  TravelerSummary
} from './models';

export interface TenantDashboardLoadingState {
  packages: boolean;
  packageDetail: boolean;
  employees: boolean;
  employeeDetail: boolean;
  attendance: boolean;
  payroll: boolean;
  guides: boolean;
  staffTravelers: boolean;
  staffDetail: boolean;
  travelers: boolean;
  travelerDetail: boolean;
  verification: boolean;
}

export interface TenantDashboardMutationState {
  packages: boolean;
  employees: boolean;
  staff: boolean;
  travelers: boolean;
  verification: boolean;
}

export interface TenantDashboardErrorState {
  packages: string | null;
  employees: string | null;
  staff: string | null;
  travelers: string | null;
  verification: string | null;
}

export interface TenantDashboardState {
  packages: EntityState<TenantPackageSummary>;
  packageDetails: Record<string, TenantPackageDetail>;
  employees: EntityState<EmployeeSummary>;
  employeeDetails: Record<string, EmployeeDetail>;
  attendanceByEmployeeId: Record<string, AttendanceRecord[]>;
  payrolls: EntityState<PayrollRecord>;
  guides: EntityState<StaffSummary>;
  staffTravelers: EntityState<StaffSummary>;
  staffDetails: Record<string, StaffDetail>;
  travelers: EntityState<TravelerSummary>;
  travelerDetails: Record<string, TravelerDetail>;
  otpDelivery: EmailOtpDelivery | null;
  theme: TenantTheme;
  uiScale: TenantUiScale;
  loading: TenantDashboardLoadingState;
  mutation: TenantDashboardMutationState;
  errors: TenantDashboardErrorState;
}

export const tenantDashboardInitialLoadingState: TenantDashboardLoadingState = {
  packages: false,
  packageDetail: false,
  employees: false,
  employeeDetail: false,
  attendance: false,
  payroll: false,
  guides: false,
  staffTravelers: false,
  staffDetail: false,
  travelers: false,
  travelerDetail: false,
  verification: false
};

export const tenantDashboardInitialMutationState: TenantDashboardMutationState = {
  packages: false,
  employees: false,
  staff: false,
  travelers: false,
  verification: false
};

export const tenantDashboardInitialErrorState: TenantDashboardErrorState = {
  packages: null,
  employees: null,
  staff: null,
  travelers: null,
  verification: null
};
