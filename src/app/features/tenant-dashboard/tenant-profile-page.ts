import { Component, ChangeDetectionStrategy, ChangeDetectorRef, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { TenantProfile } from '../../store/features/tenant-dashboard/models';
import { selectOtpDelivery, selectTenantDashboardErrors, selectVerificationLoading } from '../../store/features/tenant-dashboard/selectors';
import { formatDate, formatRelativeDate, maskEmail, toInitials } from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-profile-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_22rem]">
      <div class="space-y-6 p-4">
        <article class="tenant-card overflow-hidden">
          <div class="tenant-verification-hero p-6 sm:p-8">
            <div class="max-w-3xl">
              <div class="text-xs font-semibold uppercase tracking-[0.28em] text-white/80">Tenant Profile</div>
              <h1 class="mt-4 text-[2.4rem] font-extrabold leading-tight text-white">
                {{ tenantData?.tenantName || 'Tenant workspace profile' }}
              </h1>
              <p class="mt-4 max-w-2xl text-sm leading-7 text-white/85">
                Monitor subscription, verification, access coverage, and account activity from a single profile workspace.
              </p>
            </div>
          </div>
        </article>

        <ng-container *ngIf="tenantData; else loadingState">
          <article class="tenant-card p-6">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">General Information</div>
                <h2 class="mt-2 text-xl font-extrabold tenant-title">Tenant identity and status</h2>
              </div>
              <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">
                {{ tenantData.tenantStatus || 'Unknown' }}
              </span>
            </div>

            <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Tenant code</div>
                <div class="mt-2 text-lg font-bold tenant-title">{{ tenantData.code || 'N/A' }}</div>
              </div>
              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Last login</div>
                <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(tenantData.lastLoginedAt) }}</div>
                <div class="mt-1 text-xs tenant-muted">{{ formatRelativeDate(tenantData.lastLoginedAt) }}</div>
              </div>
              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Role</div>
                <div class="mt-2 text-lg font-bold tenant-title">{{ tenantData.roles[0]?.roleName }}</div>
              </div>
              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Total Roles</div>
                <div class="mt-2 text-lg font-bold tenant-title">{{ (tenantData.roles || []).length }}</div>
              </div>
            </div>
          </article>

          <article class="tenant-card p-6">

  <!-- Header row -->
  <div class="flex items-center justify-between">
    <!-- Left -->
    <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">
      Roles & Permissions
    </div>

    <!-- Right -->
    <span class="tenant-chip px-3 py-2 text-xs font-semibold">
      {{ permissionCount() }} permissions
    </span>
  </div>

  <div class="mt-5 space-y-4">
    <div *ngFor="let role of tenantData.roles || []"
         class="rounded-[1.5rem] border border-[var(--tenant-border)] bg-white/80 p-4">

      <div class="flex flex-wrap gap-2">
        <span *ngFor="let permission of role.permissions || []"
              class="tenant-chip px-3 py-2 text-xs font-semibold">
          {{ permission }}
        </span>
      </div>

    </div>
  </div>

</article>
        </ng-container>
      </div>

      <aside class="space-y-6 p-4" *ngIf="tenantData">

        <article class="tenant-card p-5">
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Subscription</div>
          <h2 class="mt-2 text-xl font-extrabold tenant-title">{{ tenantData.tenantSubscription?.planName || 'No active plan' }}</h2>
          <div class="mt-5 grid gap-3">
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Started on</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(tenantData.tenantSubscription?.startDate) }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Ends on</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(tenantData.tenantSubscription?.planEndOn) }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Sub. Status</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ getSubscriptionStatus(tenantData.tenantSubscription?.statusId ?? 0) }}</div>
            </div>
          </div>
        </article>

        <article class="tenant-card p-5">
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Verification</div>
          <h2 class="mt-2 text-xl font-extrabold tenant-title">
            {{ tenantData.tenantVerification?.isVerified ? 'Verified account' : 'Verification pending' }}
          </h2>
          <div class="mt-5 grid gap-3">
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Level</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ tenantData.tenantVerification?.verificationLevel || 'N/A' }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Verified on</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(tenantData.tenantVerification?.verifiedOn) }}</div>
            </div>
          </div>

          <div *ngIf="!isAlreadyVerified()" class="mt-5 grid rounded-[0.8em] border border-[var(--tenant-border)]">
            <div class="space-y-3 bg-white/80 p-4">
              <div class="text-sm font-semibold tenant-title">For Verify</div>
              <button type="button"
                      (click)="sendOtp()"
                      class="tenant-primary-button w-full px-4 py-2.5 text-sm font-semibold shadow-none transition-all duration-300"
                      [class.ring-2]="sendOtpPulse()"
                      [class.ring-[var(--tenant-accent-strong)]]="sendOtpPulse()"
                      [disabled]="verificationLoading()">
                {{ verificationLoading() ? 'Sending...' : 'Send OTP to tenant email' }}
              </button>
            </div>

            <form [formGroup]="otpForm"
                  class="space-y-3 bg-white/80 p-4"
                  (ngSubmit)="verifyOtp()">
              <div class="text-sm font-semibold tenant-title">Verify OTP</div>
              <label class="tenant-form-field">
                <span>One-time password</span>
                <input class="tenant-input h-11 px-4 text-center tracking-[0.35em]"
                       type="text"
                       maxlength="6"
                       formControlName="otp"
                       placeholder="123456" />
              </label>
              <div *ngIf="otpDelivery()" class="rounded-[1rem] border border-[var(--tenant-border)] bg-white/75 px-3 py-2 text-xs tenant-muted">
                OTP expires on {{ formatDate(otpDelivery()?.expiresOn, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit'
                }) }}.
              </div>
              <div *ngIf="verificationError()" class="rounded-[1rem] border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {{ verificationError() }}
              </div>
              <button type="submit" class="tenant-primary-button w-full px-4 py-2.5 text-sm font-semibold" [disabled]="otpForm.invalid || verificationLoading()">
                {{ verificationLoading() ? 'Verifying...' : 'Verify email OTP' }}
              </button>
            </form>
          </div>
        </article>
      </aside>

      <ng-template #loadingState>
        <div class="p-4">
          <article class="tenant-card p-8">
            <div class="flex min-h-[18rem] items-center justify-center rounded-[1.8rem] border border-dashed border-[var(--tenant-border)] bg-white/55 text-sm tenant-muted">
              Loading tenant profile...
            </div>
          </article>
        </div>
      </ng-template>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TenantProfilePage {
  private apiService = inject(ApiService);
  private toastService = inject(ToastService);
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  public tenantData: TenantProfile | null = null;

  isLoading = true;
  readonly otpDelivery = this.store.selectSignal(selectOtpDelivery);
  readonly verificationLoading = this.store.selectSignal(selectVerificationLoading);
  readonly verificationErrors = this.store.selectSignal(selectTenantDashboardErrors);
  readonly verificationError = computed(() => this.verificationErrors().verification);
  readonly isAlreadyVerified = computed(() => Boolean(this.tenantData?.tenantVerification?.isVerified));
  readonly sendOtpPulse = signal(false);
  readonly otpForm = this.fb.group({
    otp: ['', [Validators.required, Validators.minLength(6)]]
  });

  constructor() {
    this.loadTenantProfile();
  }

  async loadTenantProfile(): Promise<void> {
    try {
      this.apiService.get('/api/auth/me').subscribe({
        next: (res: any) => {
          this.isLoading = false;
          const profile = res?.data as TenantProfile | undefined;
          if (profile) {
            this.tenantData = profile;
            this.toastService.success('Profile fetched successfully', res.message);
          } else {
            this.toastService.error('Failed to fetch profile', res?.message || 'Profile response did not include data.');
          }
          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoading = false;
          this.toastService.error('Error occurred while fetching tenant profile');
          this.cdr.markForCheck();
        }
      });
    } catch (error) {
      this.isLoading = false;
      console.error('Error fetching tenant profile:', error);
      this.toastService.error('Unexpected error occurred while fetching tenant profile');
      this.cdr.markForCheck();
    }
  }

  getSubscriptionStatus(id: number): string {
    switch (id) {
      case 1: return 'Active';
      case 2: return 'Expired';
      case 3: return 'Cancelled';
      case 4: return 'InActive';
      case 5: return 'Renewed';
      case 6: return 'Superseded';
      default: return 'Unknown';
    }
  }

  get loading(): boolean {
    return this.isLoading && !this.tenantData;
  }

  permissionCount(): number {
    return (this.tenantData?.roles || []).reduce((total, role) => total + (role.permissions?.length || 0), 0);
  }

  private showVerificationToast(type: 'success' | 'error' | 'warning' | 'info', title: string, message: string): void {
    this.toastService.show(type, title, message);
  }

  private pulseSendOtpButton(): void {
    this.sendOtpPulse.set(true);
    setTimeout(() => this.sendOtpPulse.set(false), 650);
  }

  sendOtp(): void {
    this.store.dispatch(TenantDashboardActions.sendEmailOtp());
  }

  verifyOtp(): void {
    if (!this.otpDelivery()) {
      this.pulseSendOtpButton();
      this.showVerificationToast('info', 'Verification', 'Send OTP first, then enter the code to verify.');
      return;
    }

    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      this.pulseSendOtpButton();
      this.showVerificationToast('warning', 'Verification', 'Enter a valid 6-digit OTP.');
      return;
    }

    this.store.dispatch(TenantDashboardActions.verifyEmailOtp({
      otp: (this.otpForm.getRawValue().otp || '').trim()
    }));
  }

  protected readonly formatDate = formatDate;
  protected readonly formatRelativeDate = formatRelativeDate;
  protected readonly toInitials = toInitials;
}