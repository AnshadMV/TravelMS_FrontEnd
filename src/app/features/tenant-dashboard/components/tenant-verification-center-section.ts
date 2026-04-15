import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-verification-center-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="verification-center" class="tenant-card p-6 lg:p-7">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-xl font-bold tenant-title">Verification center</h2>
          <p class="mt-1 text-sm tenant-muted">Send and verify OTP for tenant email verification.</p>
        </div>

        <span class="tenant-chip px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]" [ngClass]="store.verificationStatusClass()">
          {{ store.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Pending' }}
        </span>
      </div>

      <div class="mt-6 tenant-card-soft p-5">
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Verification level</p>
            <p class="mt-2 text-sm font-semibold tenant-title">{{ store.profile()?.tenantVerification?.verificationLevel || 'Not verified yet' }}</p>
          </div>
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Verified on</p>
            <p class="mt-2 text-sm font-semibold tenant-title">{{ store.profile()?.tenantVerification?.verifiedOn ? (store.profile()?.tenantVerification?.verifiedOn | date:'medium') : 'Awaiting verification' }}</p>
          </div>
        </div>
      </div>

      <button (click)="store.sendOtp()" [disabled]="store.sendingOtp()" class="tenant-secondary-button mt-5 w-full px-4 py-3 text-sm font-semibold">
        <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.sendingOtp()">send</span>
        Send OTP to tenant email
      </button>
      <div *ngIf="store.otpMeta()" class="mt-4 rounded-[18px] border tenant-surface-divider bg-[var(--tenant-accent-soft)] px-4 py-3 text-sm text-[var(--tenant-accent-strong)]">
        OTP sent to {{ store.otpMeta()?.email }} and expires on {{ store.otpMeta()?.expiresOn | date:'medium' }}.
      </div>

      <form [formGroup]="store.otpForm" (ngSubmit)="store.verifyOtp()" class="mt-5 space-y-3">
        <input formControlName="otp" type="text" maxlength="6" placeholder="Enter 6-digit OTP" class="tenant-input px-4 py-3 text-sm tracking-[0.3em]">
        <button type="submit" [disabled]="store.otpForm.invalid || store.verifyingOtp()" class="tenant-primary-button w-full px-4 py-3 text-sm font-semibold">
          Verify OTP
        </button>
      </form>
    </section>
  `
})
export class TenantVerificationCenterSection {
  store = inject(TenantDashboardStore);
}
