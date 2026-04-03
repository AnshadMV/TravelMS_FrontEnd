import { createSelector } from '@ngrx/store';
import { tenantDashboardFeature } from './reducer';

export const selectTenantDashboardProfile = tenantDashboardFeature.selectProfile;
export const selectTenantGuides = tenantDashboardFeature.selectGuides;
export const selectTenantTravelers = tenantDashboardFeature.selectTravelers;
export const selectTenantDashboardLoading = tenantDashboardFeature.selectLoading;
export const selectTenantStaffLoading = tenantDashboardFeature.selectStaffLoading;
export const selectTenantStaffDetailLoading = tenantDashboardFeature.selectStaffDetailLoading;
export const selectTenantSendingOtp = tenantDashboardFeature.selectSendingOtp;
export const selectTenantVerifyingOtp = tenantDashboardFeature.selectVerifyingOtp;
export const selectTenantCreatingGuide = tenantDashboardFeature.selectCreatingGuide;
export const selectTenantCreatingTraveler = tenantDashboardFeature.selectCreatingTraveler;
export const selectTenantUpdatingStaff = tenantDashboardFeature.selectUpdatingStaff;
export const selectTenantOtpMeta = tenantDashboardFeature.selectOtpMeta;
export const selectTenantSelectedStaff = tenantDashboardFeature.selectSelectedStaff;
export const selectTenantActiveStaffTab = tenantDashboardFeature.selectActiveStaffTab;

export const selectTenantPermissions = createSelector(
  selectTenantDashboardProfile,
  profile => profile?.roles?.flatMap((role: any) => role.permissions || []) || []
);

export const selectTenantPrimaryRole = createSelector(
  selectTenantDashboardProfile,
  profile => profile?.roles?.[0]?.roleName || 'Tenant User'
);

export const selectTenantActiveStaffList = createSelector(
  selectTenantGuides,
  selectTenantTravelers,
  selectTenantActiveStaffTab,
  (guides, travelers, activeTab) => activeTab === 'guides' ? guides : travelers
);
