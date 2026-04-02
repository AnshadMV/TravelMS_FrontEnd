import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantVerificationCenterSection } from './components/tenant-verification-center-section';

@Component({
  selector: 'app-tenant-verification-page',
  standalone: true,
  imports: [CommonModule, TenantVerificationCenterSection],
  template: `
    <div class="mx-auto max-w-7xl space-y-8 text-slate-900">
      <section class="rounded-[32px] border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-sky-100 px-8 py-8 shadow-[0_24px_80px_rgba(37,99,235,0.12)]">
        <h1 class="text-4xl font-black tracking-tight text-slate-950">Verification Center</h1>
        <p class="mt-3 max-w-2xl text-base leading-7 text-slate-600">Handle tenant email verification with OTP sending, status visibility, and completion flow in a dedicated page.</p>
      </section>
      <app-tenant-verification-center-section></app-tenant-verification-center-section>
    </div>
  `
})
export class TenantVerificationPage implements OnInit {
  store = inject(TenantDashboardStore);

  ngOnInit() {
    this.store.init();
  }
}
