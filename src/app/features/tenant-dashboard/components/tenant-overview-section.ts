import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-overview-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="tenant-overview" class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 class="text-xl font-bold text-slate-950">Tenant overview</h2>
          <p class="mt-1 text-sm text-slate-500">Live details from your authenticated tenant profile.</p>
        </div>
        <button (click)="store.refreshDashboard()" class="inline-flex items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100">
          <span class="material-symbols-rounded text-base" [class.animate-spin]="store.loading()">refresh</span>
          Refresh dashboard
        </button>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-2">
        <div *ngFor="let detail of store.overviewCards" class="rounded-3xl border p-5" [ngClass]="detail.classes">
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-sm font-semibold text-slate-500">{{ detail.title }}</p>
              <p class="mt-3 text-lg font-bold text-slate-950">{{ detail.value() }}</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">{{ detail.description }}</p>
            </div>
            <div class="flex h-11 w-11 items-center justify-center rounded-2xl" [ngClass]="detail.iconBg">
              <span class="material-symbols-rounded text-xl" [ngClass]="detail.iconColor">{{ detail.icon }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class TenantOverviewSection {
  store = inject(TenantDashboardStore);
}
