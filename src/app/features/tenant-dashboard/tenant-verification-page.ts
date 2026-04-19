import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { selectAuthUser } from '../../store/features/auth/selectors';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import {
  selectOtpDelivery,
  selectTenantDashboardErrors,
  selectVerificationLoading
} from '../../store/features/tenant-dashboard/selectors';
import { formatDate, maskEmail } from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-verification-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_22rem]">
      <div class="space-y-6 p-4">
        <article class="tenant-card overflow-hidden">
          <div class="tenant-verification-hero p-6 sm:p-8">
            <div class="max-w-3xl">
              <div class="text-xs font-semibold uppercase tracking-[0.28em] text-white/80">Verification Center</div>
              <h1 class="mt-4 text-[2.6rem] font-extrabold leading-tight text-white">Keep tenant trust and permissions in sync</h1>
              <p class="mt-4 max-w-2xl text-sm leading-7 text-white/82">
                Send an OTP to the tenant email, verify the code, and monitor subscription and role coverage from one secure screen.
              </p>
            </div>
          </div>
        </article>

        <div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
          <article class="tenant-card p-6">
            <div class="flex items-center justify-between gap-4">
              <div>
                <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Verification Status</div>
                <h2 class="mt-2 text-xl font-extrabold tenant-title">Email verification workflow</h2>
              </div>
              <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">
                {{ currentUser()?.tenantVerification?.isVerified ? 'Verified' : 'Pending' }}
              </span>
            </div>

            <div class="mt-6 grid gap-4 lg:grid-cols-2">
              <div class="tenant-card-soft rounded-[1.5rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Tenant name</div>
                <div class="mt-2 text-lg font-bold tenant-title">{{ currentUser()?.tenantName || 'Tenant workspace' }}</div>
                <div class="mt-1 text-sm tenant-muted">{{ currentUser()?.code || 'No tenant code returned' }}</div>
              </div>
              <div class="tenant-card-soft rounded-[1.5rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Verification level</div>
                <div class="mt-2 text-lg font-bold tenant-title">{{ currentUser()?.tenantVerification?.verificationLevel || 'Not verified yet' }}</div>
                <div class="mt-1 text-sm tenant-muted">{{ formatDate(currentUser()?.tenantVerification?.verifiedOn) }}</div>
              </div>
            </div>

            <div class="mt-6 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <form class="space-y-4 rounded-[1.8rem] border border-[var(--tenant-border)] bg-white/80 p-5" (ngSubmit)="sendOtp()">
                <div>
                  <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Step 1</div>
                  <div class="mt-2 text-lg font-bold tenant-title">Send OTP</div>
                  <div class="mt-1 text-sm tenant-muted">Dispatches the send-otp endpoint to the logged-in tenant email.</div>
                </div>
                <div class="rounded-[1.25rem] border border-[var(--tenant-border)] bg-[var(--tenant-accent-soft)] px-4 py-3 text-sm text-[var(--tenant-accent-strong)]">
                  Target email: {{ maskEmail(otpDelivery()?.email || currentUser()?.tenantName || currentUser()?.code) }}
                </div>
                <button type="submit" class="tenant-primary-button w-full px-5 py-3 text-sm font-semibold" [disabled]="verificationLoading()">
                  {{ verificationLoading() ? 'Sending...' : 'Send OTP to tenant email' }}
                </button>
              </form>

              <form [formGroup]="otpForm"
                    class="space-y-4 rounded-[1.8rem] border border-[var(--tenant-border)] bg-white/80 p-5"
                    (ngSubmit)="verifyOtp()">
                <div>
                  <div class="text-xs uppercase tracking-[0.18em] tenant-muted">Step 2</div>
                  <div class="mt-2 text-lg font-bold tenant-title">Verify OTP</div>
                  <div class="mt-1 text-sm tenant-muted">Completes the verification API call and refreshes the profile.</div>
                </div>
                <label class="tenant-form-field">
                  <span>One-time password</span>
                  <input class="tenant-input h-12 px-4 text-center tracking-[0.45em]" type="text" maxlength="6" formControlName="otp" placeholder="123456" />
                </label>
                <div *ngIf="otpDelivery()" class="rounded-[1.25rem] border border-[var(--tenant-border)] bg-white/75 px-4 py-3 text-sm tenant-muted">
                  OTP sent to {{ maskEmail(otpDelivery()?.email) }} and expires on {{ formatDate(otpDelivery()?.expiresOn, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit'
                  }) }}.
                </div>
                <div *ngIf="verificationError()" class="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {{ verificationError() }}
                </div>
                <button type="submit" class="tenant-primary-button w-full px-5 py-3 text-sm font-semibold" [disabled]="otpForm.invalid || verificationLoading()">
                  {{ verificationLoading() ? 'Verifying...' : 'Verify email OTP' }}
                </button>
              </form>
            </div>
          </article>

          <article class="tenant-card p-6">
            <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Roles & Permissions</div>
            <h2 class="mt-2 text-xl font-extrabold tenant-title">Access coverage</h2>

            <div class="mt-5 space-y-4">
              <div *ngFor="let role of currentUser()?.roles || []" class="rounded-[1.5rem] border border-[var(--tenant-border)] bg-white/80 p-4">
                <div class="flex items-center justify-between gap-3">
                  <div class="text-lg font-bold tenant-title">{{ role.roleName }}</div>
                  <span class="tenant-chip px-3 py-2 text-xs font-semibold">{{ role.permissions?.length || 0 }} permissions</span>
                </div>
                <div class="mt-4 flex flex-wrap gap-2">
                  <span *ngFor="let permission of role.permissions" class="tenant-chip px-3 py-2 text-xs font-semibold">{{ permission }}</span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      <aside class="space-y-6 p-4">
        <article class="tenant-card p-5">
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Subscription</div>
          <h2 class="mt-2 text-xl font-extrabold tenant-title">{{ currentUser()?.tenantSubscription?.planName || 'No active plan' }}</h2>
          <div class="mt-5 grid gap-3">
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Started on</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(currentUser()?.tenantSubscription?.startDate) }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Ends on</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(currentUser()?.tenantSubscription?.planEndOn) }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Status Id</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ currentUser()?.tenantSubscription?.statusId ?? 'N/A' }}</div>
            </div>
          </div>
        </article>

        <article class="tenant-card p-5">
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Profile Health</div>
          <h2 class="mt-2 text-xl font-extrabold tenant-title">Session snapshot</h2>
          <div class="mt-5 space-y-4">
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Last login</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(currentUser()?.lastLoginedAt, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit'
              }) }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Tenant status</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ currentUser()?.tenantStatus || 'Unknown' }}</div>
            </div>
            <div class="tenant-card-soft rounded-[1.4rem] p-4">
              <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Role count</div>
              <div class="mt-2 text-sm font-semibold tenant-title">{{ (currentUser()?.roles || []).length }}</div>
            </div>
          </div>
        </article>
      </aside>
    </section>
  `
})
export class TenantVerificationPage {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  readonly currentUser = this.store.selectSignal(selectAuthUser);
  readonly otpDelivery = this.store.selectSignal(selectOtpDelivery);
  readonly verificationLoading = this.store.selectSignal(selectVerificationLoading);
  readonly verificationErrors = this.store.selectSignal(selectTenantDashboardErrors);
  readonly verificationError = computed(() => this.verificationErrors().verification);

  readonly otpForm = this.fb.group({
    otp: ['', [Validators.required, Validators.minLength(6)]]
  });

  sendOtp(): void {
    this.store.dispatch(TenantDashboardActions.sendEmailOtp());
  }

  verifyOtp(): void {
    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      return;
    }

    this.store.dispatch(TenantDashboardActions.verifyEmailOtp({
      otp: (this.otpForm.getRawValue().otp || '').trim()
    }));
  }

  protected readonly formatDate = formatDate;
  protected readonly maskEmail = maskEmail;
}
