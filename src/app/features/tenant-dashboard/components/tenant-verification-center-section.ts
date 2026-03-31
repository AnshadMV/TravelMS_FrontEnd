import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-verification-center-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section id="verification-center" class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex items-center justify-between gap-3">
        <div>
          <h2 class="text-xl font-bold text-slate-950">Verification center</h2>
          <p class="mt-1 text-sm text-slate-500">Send and verify OTP for tenant email verification.</p>
        </div>
        <span class="rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em]" [ngClass]="store.verificationStatusClass()">
          {{ store.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Pending' }}
        </span>
      </div>

      <div class="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
        <div class="grid gap-4 sm:grid-cols-2">
          <div><p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Verification level</p><p class="mt-2 text-sm font-semibold text-slate-900">{{ store.profile()?.tenantVerification?.verificationLevel || 'Not verified yet' }}</p></div>
          <div><p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Verified on</p><p class="mt-2 text-sm font-semibold text-slate-900">{{ store.profile()?.tenantVerification?.verifiedOn ? (store.profile()?.tenantVerification?.verifiedOn | date:'medium') : 'Awaiting verification' }}</p></div>
        </div>
      </div>

      <button (click)="store.sendOtp()" [disabled]="store.sendingOtp()" class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-60">Send OTP to tenant email</button>
      <div *ngIf="store.otpMeta()" class="mt-4 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">OTP sent to {{ store.otpMeta()?.email }} and expires on {{ store.otpMeta()?.expiresOn | date:'medium' }}.</div>

      <form [formGroup]="store.otpForm" (ngSubmit)="store.verifyOtp()" class="mt-5 space-y-3">
        <input formControlName="otp" type="text" maxlength="6" placeholder="Enter 6-digit OTP" class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm tracking-[0.3em] text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100">
        <button type="submit" [disabled]="store.otpForm.invalid || store.verifyingOtp()" class="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">Verify OTP</button>
      </form>
    </section>
  `
})
export class TenantVerificationCenterSection {
  store = inject(TenantDashboardStore);
}
