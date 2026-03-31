import { Injectable, computed, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';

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
  private auth = inject(AuthService);
  private api = inject(ApiService);
  private toast = inject(ToastService);
  private fb = inject(FormBuilder);

  currentUser = this.auth.currentUser;
  activeSection = signal('tenant-overview');

  loading = signal(false);
  staffLoading = signal(false);
  staffDetailLoading = signal(false);
  sendingOtp = signal(false);
  verifyingOtp = signal(false);
  creatingGuide = signal(false);
  creatingTraveler = signal(false);
  updatingStaff = signal(false);

  profile = signal<TenantProfile | null>(null);
  guides = signal<StaffMember[]>([]);
  travelers = signal<StaffMember[]>([]);
  activeStaffTab = signal<'guides' | 'travelers'>('guides');
  selectedStaff = signal<StaffMember | null>(null);
  otpMeta = signal<{ email: string; expiresOn: string } | null>(null);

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

  permissions = computed(() => this.profile()?.roles?.flatMap(role => role.permissions || []) || []);
  primaryRole = computed(() => this.profile()?.roles?.[0]?.roleName || 'Tenant User');
  activeStaffList = computed(() => this.activeStaffTab() === 'guides' ? this.guides() : this.travelers());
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
    this.profile.set(this.normalizeProfile(this.currentUser()));
    this.refreshDashboard();
  }

  setActiveSection(sectionId: string) {
    this.activeSection.set(sectionId);
  }

  refreshDashboard() {
    this.loading.set(true);
    this.auth.loadProfile().subscribe({
      next: (res) => {
        this.profile.set(this.normalizeProfile(res.data));
        this.loadStaff();
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error', 'Failed to refresh tenant profile.');
        this.loading.set(false);
        this.loadStaff();
      }
    });
  }

  loadStaff() {
    this.staffLoading.set(true);
    forkJoin({
      guides: this.api.get<StaffMember[]>('/api/tenant/staff/guides/getAll'),
      travelers: this.api.get<StaffMember[]>('/api/tenant/staff/travelers/getAll')
    }).subscribe({
      next: ({ guides, travelers }) => {
        this.guides.set(guides.data || []);
        this.travelers.set(travelers.data || []);
        this.staffLoading.set(false);
      },
      error: () => {
        this.toast.error('Error', 'Failed to load tenant staff.');
        this.staffLoading.set(false);
      }
    });
  }

  sendOtp() {
    this.sendingOtp.set(true);
    this.api.post<{ email: string; expiresOn: string }>('/api/tenant/email/send-otp', {}).subscribe({
      next: (res) => {
        this.otpMeta.set(res.data);
        this.toast.success('OTP sent', res.message);
        this.sendingOtp.set(false);
      },
      error: (err) => {
        this.toast.error('OTP failed', err.error?.message || 'Unable to send OTP.');
        this.sendingOtp.set(false);
      }
    });
  }

  verifyOtp() {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      this.toast.warning('Invalid OTP', 'OTP must be 6 digits.');
      return;
    }

    this.verifyingOtp.set(true);
    this.api.post('/api/tenant/email/verify-otp', { otp: this.otpForm.value.otp }).subscribe({
      next: (res) => {
        this.toast.success('Verification complete', res.message);
        this.otpForm.reset();
        this.verifyingOtp.set(false);
        this.refreshDashboard();
      },
      error: (err) => {
        this.toast.error('Verification failed', err.error?.Message || err.error?.message || 'OTP verification failed.');
        this.verifyingOtp.set(false);
      }
    });
  }

  createStaff(type: 'guide' | 'traveler') {
    const form = type === 'guide' ? this.guideForm : this.travelerForm;
    if (form.invalid) {
      form.markAllAsTouched();
      this.toast.warning('Validation error', `Please complete the ${type} form.`);
      return;
    }

    type === 'guide' ? this.creatingGuide.set(true) : this.creatingTraveler.set(true);
    const endpoint = type === 'guide' ? '/api/tenant/staff/guides/create' : '/api/tenant/staff/travelers/create';

    this.api.post<string>(endpoint, form.getRawValue()).subscribe({
      next: (res) => {
        this.toast.success(`${this.toTitle(type)} created`, res.message);
        form.reset();
        type === 'guide' ? this.creatingGuide.set(false) : this.creatingTraveler.set(false);
        this.activeStaffTab.set(type === 'guide' ? 'guides' : 'travelers');
        this.loadStaff();
      },
      error: (err) => {
        this.toast.error(`Create ${type} failed`, err.error?.message || 'Unable to create staff member.');
        type === 'guide' ? this.creatingGuide.set(false) : this.creatingTraveler.set(false);
      }
    });
  }

  viewStaff(member: StaffMember) {
    this.staffDetailLoading.set(true);
    this.selectedStaff.set(member);
    this.api.get<StaffMember>(`/api/tenant/staff/${member.userId}/staff/getbyId`).subscribe({
      next: (res) => {
        this.selectedStaff.set(res.data);
        this.updateStaffForm.patchValue({ phone: res.data.phone || '' });
        this.staffDetailLoading.set(false);
      },
      error: (err) => {
        this.toast.error('Detail failed', err.error?.message || 'Unable to load staff detail.');
        this.staffDetailLoading.set(false);
      }
    });
  }

  updateStaff() {
    const member = this.selectedStaff();
    if (!member || this.updateStaffForm.invalid) {
      this.updateStaffForm.markAllAsTouched();
      return;
    }

    this.updatingStaff.set(true);
    this.api.patch(`/api/tenant/staff/${member.userId}/staff/update`, this.updateStaffForm.getRawValue()).subscribe({
      next: (res) => {
        this.toast.success('Staff updated', res.message);
        this.updatingStaff.set(false);
        this.viewStaff(member);
        this.loadStaff();
      },
      error: (err) => {
        this.toast.error('Update failed', err.error?.message || 'Unable to update staff member.');
        this.updatingStaff.set(false);
      }
    });
  }

  toggleStaff(member: StaffMember) {
    this.api.put(`/api/tenant/staff/${member.userId}/toggle-active`, {}).subscribe({
      next: (res) => {
        this.toast.success('Status updated', res.message);
        this.loadStaff();
        if (this.selectedStaff()?.userId === member.userId) this.viewStaff(member);
      },
      error: (err) => this.toast.error('Toggle failed', err.error?.message || 'Unable to toggle staff status.')
    });
  }

  deleteStaff(member: StaffMember) {
    if (!confirm(`Delete ${member.email}?`)) return;

    this.api.delete(`/api/tenant/staff/${member.userId}/staff/delete`).subscribe({
      next: (res) => {
        this.toast.success('Staff deleted', res.message);
        if (this.selectedStaff()?.userId === member.userId) this.closeStaffModal();
        this.loadStaff();
      },
      error: (err) => this.toast.error('Delete failed', err.error?.message || 'Unable to delete staff member.')
    });
  }

  closeStaffModal() {
    this.selectedStaff.set(null);
    this.updateStaffForm.reset();
  }

  verificationStatusClass(): string {
    return this.profile()?.tenantVerification?.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700';
  }

  formatDate(value?: string | null): string {
    if (!value) return 'N/A';
    return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
  }

  private normalizeProfile(user: any): TenantProfile | null {
    if (!user) return null;
    return {
      ...user,
      code: user.code || user.tenantCode || '',
      email: user.email,
      roles: (user.roles || []).map((role: any) => ({ roleName: role.roleName || role.name || 'Tenant User', permissions: role.permissions || [] }))
    };
  }

  private toTitle(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }
}
