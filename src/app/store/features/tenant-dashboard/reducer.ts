import { createFeature, createReducer, on } from '@ngrx/store';
import { TenantDashboardActions } from './actions';
import { initialTenantDashboardState } from './state';

export const tenantDashboardFeature = createFeature({
  name: 'tenantDashboard',
  reducer: createReducer(
    initialTenantDashboardState,
    on(TenantDashboardActions.loadDashboard, state => ({ ...state, loading: true, error: null })),
    on(TenantDashboardActions.loadDashboardSuccess, TenantDashboardActions.syncProfile, (state, { profile }) => ({
      ...state,
      profile,
      loading: false
    })),
    on(TenantDashboardActions.loadDashboardFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error: error?.error?.message || error?.message || 'Unable to load tenant dashboard.'
    })),
    on(TenantDashboardActions.loadStaff, state => ({ ...state, staffLoading: true, error: null })),
    on(TenantDashboardActions.loadStaffSuccess, (state, { guides, travelers }) => ({
      ...state,
      guides,
      travelers,
      staffLoading: false
    })),
    on(TenantDashboardActions.loadStaffFailure, (state, { error }) => ({
      ...state,
      staffLoading: false,
      error: error?.error?.message || error?.message || 'Unable to load tenant staff.'
    })),
    on(TenantDashboardActions.setActiveStaffTab, (state, { tab }) => ({ ...state, activeStaffTab: tab })),
    on(TenantDashboardActions.sendOtp, state => ({ ...state, sendingOtp: true })),
    on(TenantDashboardActions.sendOtpSuccess, (state, { meta }) => ({ ...state, sendingOtp: false, otpMeta: meta })),
    on(TenantDashboardActions.sendOtpFailure, state => ({ ...state, sendingOtp: false })),
    on(TenantDashboardActions.verifyOtp, state => ({ ...state, verifyingOtp: true })),
    on(TenantDashboardActions.verifyOtpSuccess, state => ({ ...state, verifyingOtp: false, otpMeta: null })),
    on(TenantDashboardActions.verifyOtpFailure, state => ({ ...state, verifyingOtp: false })),
    on(TenantDashboardActions.createStaff, (state, { staffType }) => ({
      ...state,
      creatingGuide: staffType === 'guide' ? true : state.creatingGuide,
      creatingTraveler: staffType === 'traveler' ? true : state.creatingTraveler
    })),
    on(TenantDashboardActions.createStaffSuccess, TenantDashboardActions.createStaffFailure, (state, { staffType }) => ({
      ...state,
      creatingGuide: staffType === 'guide' ? false : state.creatingGuide,
      creatingTraveler: staffType === 'traveler' ? false : state.creatingTraveler
    })),
    on(TenantDashboardActions.loadStaffDetail, (state, { member }) => ({
      ...state,
      selectedStaff: member,
      staffDetailLoading: true
    })),
    on(TenantDashboardActions.loadStaffDetailSuccess, (state, { member }) => ({
      ...state,
      selectedStaff: member,
      staffDetailLoading: false
    })),
    on(TenantDashboardActions.loadStaffDetailFailure, state => ({
      ...state,
      staffDetailLoading: false
    })),
    on(TenantDashboardActions.updateStaff, state => ({ ...state, updatingStaff: true })),
    on(TenantDashboardActions.updateStaffSuccess, TenantDashboardActions.updateStaffFailure, state => ({
      ...state,
      updatingStaff: false
    })),
    on(TenantDashboardActions.closeStaffModal, state => ({
      ...state,
      selectedStaff: null,
      staffDetailLoading: false
    }))
  )
});
