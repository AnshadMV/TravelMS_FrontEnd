import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantOverviewSection } from './components/tenant-overview-section';

@Component({
  selector: 'app-tenant-dashboard',
  standalone: true,
  imports: [CommonModule, TenantOverviewSection],
  template: `
    <div class="mx-auto max-w-7xl space-y-8 text-slate-900">
      <section class="relative overflow-hidden rounded-[32px] border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-sky-100 px-8 py-8 shadow-[0_24px_80px_rgba(37,99,235,0.12)]">
        <div class="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-blue-200/50 blur-3xl"></div>
        <div class="absolute bottom-0 right-20 h-24 w-24 rounded-full bg-cyan-200/40 blur-2xl"></div>

        <div class="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div class="max-w-2xl space-y-4">
            <div class="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">
              <span class="material-symbols-rounded text-sm">apartment</span>
              Tenant Overview
            </div>
            <div>
              <h1 class="text-4xl font-black tracking-tight text-slate-950">{{ store.profile()?.tenantName || 'Tenant' }} Overview</h1>
              <p class="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                A focused landing page for tenant identity, plan status, verification state, and recent account context without the extra workspace sections below it.
              </p>
            </div>
          </div>

          <div class="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div *ngFor="let stat of store.heroStats" class="rounded-3xl border border-white/70 bg-white/90 p-5 shadow-lg shadow-blue-100/70 backdrop-blur">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-semibold text-slate-500">{{ stat.label }}</p>
                  <p class="mt-3 text-2xl font-black text-slate-950">{{ stat.value() }}</p>
                  <p class="mt-2 text-sm leading-6 text-slate-500">{{ stat.caption }}</p>
                </div>
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl" [ngClass]="stat.iconBg">
                  <span class="material-symbols-rounded text-xl" [ngClass]="stat.iconColor">{{ stat.icon }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <app-tenant-overview-section></app-tenant-overview-section>
    </div>
  `
})
export class TenantDashboard implements OnInit {
  store = inject(TenantDashboardStore);

  ngOnInit() {
    this.store.init();
  }
}
