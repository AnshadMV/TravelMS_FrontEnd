import { createSelector } from '@ngrx/store';
import {
  employeesAdapter,
  packagesAdapter,
  payrollsAdapter,
  staffAdapter,
  tenantDashboardFeature,
  travelersAdapter
} from './reducer';

const packageEntitySelectors = packagesAdapter.getSelectors();
const employeeEntitySelectors = employeesAdapter.getSelectors();
const payrollEntitySelectors = payrollsAdapter.getSelectors();
const staffEntitySelectors = staffAdapter.getSelectors();
const travelerEntitySelectors = travelersAdapter.getSelectors();

export const selectTenantTheme = tenantDashboardFeature.selectTheme;
export const selectTenantUiScale = tenantDashboardFeature.selectUiScale;
export const selectTenantDashboardLoadingState = tenantDashboardFeature.selectLoading;
export const selectTenantDashboardMutationState = tenantDashboardFeature.selectMutation;
export const selectTenantDashboardErrors = tenantDashboardFeature.selectErrors;
export const selectOtpDelivery = tenantDashboardFeature.selectOtpDelivery;
export const selectPackageDetailsMap = tenantDashboardFeature.selectPackageDetails;
export const selectEmployeeDetailsMap = tenantDashboardFeature.selectEmployeeDetails;
export const selectAttendanceByEmployeeId = tenantDashboardFeature.selectAttendanceByEmployeeId;
export const selectStaffDetailsMap = tenantDashboardFeature.selectStaffDetails;
export const selectTravelerDetailsMap = tenantDashboardFeature.selectTravelerDetails;

export const selectAllPackages = createSelector(
  tenantDashboardFeature.selectPackages,
  state => packageEntitySelectors.selectAll(state)
);

export const selectAllEmployees = createSelector(
  tenantDashboardFeature.selectEmployees,
  state => employeeEntitySelectors.selectAll(state)
);

export const selectAllPayrolls = createSelector(
  tenantDashboardFeature.selectPayrolls,
  state => payrollEntitySelectors.selectAll(state)
);

export const selectAllGuides = createSelector(
  tenantDashboardFeature.selectGuides,
  state => staffEntitySelectors.selectAll(state)
);

export const selectAllStaffTravelers = createSelector(
  tenantDashboardFeature.selectStaffTravelers,
  state => staffEntitySelectors.selectAll(state)
);

export const selectAllStaff = createSelector(
  selectAllGuides,
  selectAllStaffTravelers,
  (guides, travelers) => [...guides, ...travelers].sort((a, b) => new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime())
);

export const selectAllTravelers = createSelector(
  tenantDashboardFeature.selectTravelers,
  state => travelerEntitySelectors.selectAll(state)
);

export const selectPackagesLoading = createSelector(
  selectTenantDashboardLoadingState,
  loading => loading.packages || loading.packageDetail
);

export const selectEmployeesLoading = createSelector(
  selectTenantDashboardLoadingState,
  loading => loading.employees || loading.employeeDetail || loading.attendance || loading.payroll
);

export const selectStaffLoading = createSelector(
  selectTenantDashboardLoadingState,
  loading => loading.guides || loading.staffTravelers || loading.staffDetail
);

export const selectTravelersLoading = createSelector(
  selectTenantDashboardLoadingState,
  loading => loading.travelers || loading.travelerDetail
);

export const selectVerificationLoading = createSelector(
  selectTenantDashboardLoadingState,
  selectTenantDashboardMutationState,
  (loading, mutation) => loading.verification || mutation.verification
);

export const selectAnyTenantMutationLoading = createSelector(
  selectTenantDashboardMutationState,
  mutation => Object.values(mutation).some(Boolean)
);
