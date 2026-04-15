import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantVerificationCenterSection } from './components/tenant-verification-center-section';

@Component({
  selector: 'app-tenant-verification-page',
  standalone: true,
  imports: [CommonModule, RouterLink, TenantVerificationCenterSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-[var(--tenant-text)]">
      <section class="tenant-card p-6 sm:p-8">
        <div class="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div class="max-w-3xl">
            <span class="tenant-chip-accent px-4 py-1 text-[11px] font-bold uppercase tracking-[0.3em]">
              Verification center
            </span>
            <h1 class="mt-4 text-3xl font-black tracking-tight tenant-title sm:text-4xl">
              OTP and tenant verification
            </h1>
            <p class="mt-4 max-w-2xl text-base leading-7 tenant-muted">
              Send the verification OTP, confirm the code, and keep the same backend workflow. The difference is purely in the presentation.
            </p>

            <div class="mt-6 flex flex-wrap gap-3">
              <a routerLink="/tenant-dashboard" class="tenant-chip px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">arrow_back</span>
                Back to dashboard
              </a>
              <button (click)="store.sendOtp()" [disabled]="store.sendingOtp()" class="tenant-secondary-button px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.sendingOtp()">send</span>
                Send OTP
              </button>
            </div>
          </div>

          <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
            <article *ngFor="let stat of verificationStats()" class="tenant-card-soft p-5">
              <p class="text-sm font-semibold tenant-muted">{{ stat.label }}</p>
              <p class="mt-3 text-2xl font-black tenant-title">{{ stat.value }}</p>
              <p class="mt-2 text-sm leading-6 tenant-muted">{{ stat.caption }}</p>
            </article>
          </div>
        </div>
      </section>

      <app-tenant-verification-center-section></app-tenant-verification-center-section>
    </div>
  `
})
export class TenantVerificationPage {
  store = inject(TenantDashboardStore);

  readonly verificationStats = computed(() => [
    {
      label: 'Status',
      value: this.store.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Pending',
      caption: 'Current tenant verification state.'
    },
    {
      label: 'Level',
      value: this.store.profile()?.tenantVerification?.verificationLevel || 'Not set',
      caption: 'Verification level from the session profile.'
    },
    {
      label: 'OTP',
      value: this.store.otpMeta()?.email ? 'Sent' : 'Idle',
      caption: this.store.otpMeta()?.expiresOn
        ? `Expires ${this.store.formatDate(this.store.otpMeta()?.expiresOn)}`
        : 'Send a fresh OTP from the form below.'
    }
  ]);
}
