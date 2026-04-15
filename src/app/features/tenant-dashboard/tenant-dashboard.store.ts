import { Injectable, computed, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ToastService } from '../../shared/services/toast.service';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import {
  selectTenantActiveStaffList,
  selectTenantActiveStaffTab,
  selectTenantCreatingGuide,
  selectTenantCreatingTraveler,
  selectTenantDashboardLoading,
  selectTenantDashboardProfile,
  selectTenantGuides,
  selectTenantOtpMeta,
  selectTenantPermissions,
  selectTenantSelectedStaff,
  selectTenantSendingOtp,
  selectTenantStaffDetailLoading,
  selectTenantStaffLoading,
  selectTenantTravelers,
  selectTenantUpdatingStaff,
  selectTenantVerifyingOtp
} from '../../store/features/tenant-dashboard/selectors';
import { selectAuthUser } from '../../store/features/auth/selectors';

export interface TenantSubscription {
  planName: string;
  startDate: string;
  planEndOn: string;
  statusId: number;
}

export interface TenantVerification {
  isVerified: boolean;
  verificationLevel: string;
  verifiedOn: string;
}

export interface TenantRole {
  roleName: string;
  permissions: string[];
}

export interface TenantRoleOverviewItem {
  roleName: string;
  permissions: string[];
  permissionCount: number;
  isPrimary: boolean;
}

export interface TenantProfile {
  userId: string;
  tenantId: string;
  tenantName: string;
  code: string;
  lastLoginedAt: string | null;
  tenantStatus: string;
  tenantSubscription?: TenantSubscription;
  roles: TenantRole[];
  tenantVerification?: TenantVerification;
  email?: string;
}

export interface StaffMember {
  userId: string;
  email: string;
  phone: string;
  roleName: string;
  isActive: boolean;
  isBlocked: boolean;
  createdOn: string;
  lastLoginAt?: string | null;
  modifiedOn?: string | null;
}

@Injectable({ providedIn: 'root' })
export class TenantDashboardStore {
  private store = inject(Store);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);
  private activeStaffTabSignal = this.store.selectSignal(selectTenantActiveStaffTab);

  currentUser = this.store.selectSignal(selectAuthUser);
  loading = this.store.selectSignal(selectTenantDashboardLoading);
  staffLoading = this.store.selectSignal(selectTenantStaffLoading);
  staffDetailLoading = this.store.selectSignal(selectTenantStaffDetailLoading);
  sendingOtp = this.store.selectSignal(selectTenantSendingOtp);
  verifyingOtp = this.store.selectSignal(selectTenantVerifyingOtp);
  creatingGuide = this.store.selectSignal(selectTenantCreatingGuide);
  creatingTraveler = this.store.selectSignal(selectTenantCreatingTraveler);
  updatingStaff = this.store.selectSignal(selectTenantUpdatingStaff);
  profile = this.store.selectSignal(selectTenantDashboardProfile) as () => TenantProfile | null;
  guides = this.store.selectSignal(selectTenantGuides) as () => StaffMember[];
  travelers = this.store.selectSignal(selectTenantTravelers) as () => StaffMember[];
  activeStaffTab = Object.assign(
    () => this.activeStaffTabSignal(),
    {
      set: (tab: 'guides' | 'travelers') => this.store.dispatch(TenantDashboardActions.setActiveStaffTab({ tab }))
    }
  );
  selectedStaff = this.store.selectSignal(selectTenantSelectedStaff) as () => StaffMember | null;
  otpMeta = this.store.selectSignal(selectTenantOtpMeta);

  otpForm = this.fb.group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
  });

  guideForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', Validators.required]
  });

  travelerForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', Validators.required]
  });

  updateStaffForm = this.fb.group({
    phone: ['', Validators.required]
  });

  permissions = this.store.selectSignal(selectTenantPermissions);
  primaryRole = computed(() => this.profile()?.roles?.[0]?.roleName || 'Tenant User');
  roleOverview = computed<TenantRoleOverviewItem[]>(() =>
    (this.profile()?.roles || []).map((role, index) => {
      const permissions = Array.isArray(role?.permissions) ? role.permissions : [];

      return {
        roleName: role?.roleName || `Role ${index + 1}`,
        permissions,
        permissionCount: permissions.length,
        isPrimary: index === 0
      };
    })
  );
  activeStaffList = this.store.selectSignal(selectTenantActiveStaffList) as () => StaffMember[];
  guideCount = computed(() => this.guides().length);
  travelerCount = computed(() => this.travelers().length);
  activeStaffCount = computed(() => [...this.guides(), ...this.travelers()].filter(member => member.isActive).length);

  heroStats = [
    { label: 'Plan', value: () => this.profile()?.tenantSubscription?.planName || 'No active plan', caption: 'Subscription pulled directly from your tenant profile.', icon: 'workspace_premium', iconBg: 'bg-blue-100', iconColor: 'text-blue-700' },
    { label: 'Tenant status', value: () => this.profile()?.tenantStatus || 'Unknown', caption: 'Current tenant operating state.', icon: 'verified', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-700' },
    { label: 'Guides', value: () => `${this.guideCount()}`, caption: 'Guide accounts available in this tenant.', icon: 'hiking', iconBg: 'bg-cyan-100', iconColor: 'text-cyan-700' },
    { label: 'Travelers', value: () => `${this.travelerCount()}`, caption: 'Traveler accounts managed in this workspace.', icon: 'luggage', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-700' }
  ];

  overviewCards = [
    { title: 'Tenant name', value: () => this.profile()?.tenantName || 'Unavailable', description: 'The current workspace is scoped to the tenant resolved from your session cookie.', icon: 'apartment', iconBg: 'bg-blue-100', iconColor: 'text-blue-700', classes: 'border-blue-100 bg-blue-50/70' },
    { title: 'Subscription window', value: () => this.profile()?.tenantSubscription?.planEndOn ? `Ends ${this.formatDate(this.profile()?.tenantSubscription?.planEndOn)}` : 'No subscription window', description: 'Track when the tenant plan expires so renewals are visible at a glance.', icon: 'calendar_month', iconBg: 'bg-cyan-100', iconColor: 'text-cyan-700', classes: 'border-cyan-100 bg-cyan-50/70' },
    { title: 'Verification state', value: () => this.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Verification pending', description: 'Send an OTP and confirm verification from the panel on the right.', icon: 'mark_email_read', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-700', classes: 'border-emerald-100 bg-emerald-50/70' },
    { title: 'Last tenant login', value: () => this.profile()?.lastLoginedAt ? this.formatDate(this.profile()?.lastLoginedAt) : 'No login activity yet', description: 'Helpful for spotting recent tenant access and account usage.', icon: 'schedule', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-700', classes: 'border-indigo-100 bg-indigo-50/70' }
  ];

  staffMetrics = [
    { label: 'Total active staff', value: () => `${this.activeStaffCount()}`, caption: 'Combined active guide and traveler accounts.', icon: 'groups', iconBg: 'bg-blue-100', iconColor: 'text-blue-700' },
    { label: 'Guide roster', value: () => `${this.guideCount()}`, caption: 'Use this to monitor your guide capacity.', icon: 'map', iconBg: 'bg-cyan-100', iconColor: 'text-cyan-700' },
    { label: 'Traveler roster', value: () => `${this.travelerCount()}`, caption: 'Traveler records managed by this tenant.', icon: 'flight_takeoff', iconBg: 'bg-indigo-100', iconColor: 'text-indigo-700' }
  ];

  init() {
    this.store.dispatch(TenantDashboardActions.initialize());
  }

  refreshDashboard() {
    this.store.dispatch(TenantDashboardActions.loadDashboard());
  }

  loadStaff() {
    this.store.dispatch(TenantDashboardActions.loadStaff());
  }

  sendOtp() {
    this.store.dispatch(TenantDashboardActions.sendOtp());
  }

  verifyOtp() {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      this.toast.warning('Invalid OTP', 'OTP must be 6 digits.');
      return;
    }

    this.store.dispatch(TenantDashboardActions.verifyOtp({ otp: this.otpForm.value.otp || '' }));
    this.otpForm.reset();
  }

  createStaff(type: 'guide' | 'traveler') {
    const form = type === 'guide' ? this.guideForm : this.travelerForm;
    if (form.invalid) {
      form.markAllAsTouched();
      this.toast.warning('Validation error', `Please complete the ${type} form.`);
      return;
    }

    this.store.dispatch(TenantDashboardActions.createStaff({ staffType: type, payload: form.getRawValue() }));
    form.reset();
  }

  viewStaff(member: StaffMember) {
    this.updateStaffForm.patchValue({ phone: member.phone || '' });
    this.store.dispatch(TenantDashboardActions.loadStaffDetail({ member }));
  }

  updateStaff() {
    const member = this.selectedStaff();
    if (!member || this.updateStaffForm.invalid) {
      this.updateStaffForm.markAllAsTouched();
      return;
    }

    this.store.dispatch(TenantDashboardActions.updateStaff({ userId: member.userId, payload: this.updateStaffForm.getRawValue() }));
  }

  toggleStaff(member: StaffMember) {
    this.store.dispatch(TenantDashboardActions.toggleStaff({ member }));
  }

  deleteStaff(member: StaffMember) {
    if (!confirm(`Delete ${member.email}?`)) return;

    this.store.dispatch(TenantDashboardActions.deleteStaff({ member }));
    if (this.selectedStaff()?.userId === member.userId) {
      this.closeStaffModal();
    }
  }

  closeStaffModal() {
    this.store.dispatch(TenantDashboardActions.closeStaffModal());
    this.updateStaffForm.reset();
  }

  verificationStatusClass(): string {
    return this.profile()?.tenantVerification?.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700';
  }

  formatDate(value?: string | null): string {
    if (!value) return 'N/A';
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
  }
}
