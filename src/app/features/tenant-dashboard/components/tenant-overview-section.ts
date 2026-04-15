import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-overview-section',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="tenant-overview" class="tenant-card p-6 lg:p-7">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 class="text-xl font-bold tenant-title">Workspace essentials</h2>
          <p class="mt-1 text-sm tenant-muted">The profile values you need most often.</p>
        </div>

        <button (click)="store.refreshDashboard()" class="tenant-secondary-button px-4 py-2 text-sm font-semibold">
          <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.loading()">refresh</span>
          Refresh dashboard
        </button>
      </div>

      <div class="mt-6 grid gap-4 md:grid-cols-3">
        <div class="tenant-card-soft p-5">
          <p class="text-[11px] font-bold uppercase tracking-[0.24em] tenant-muted">Tenant code</p>
          <p class="mt-3 text-lg font-bold tenant-title">{{ store.profile()?.code || 'Pending' }}</p>
        </div>

        <div class="tenant-card-soft p-5">
          <p class="text-[11px] font-bold uppercase tracking-[0.24em] tenant-muted">Subscription</p>
          <p class="mt-3 text-lg font-bold tenant-title">{{ store.profile()?.tenantSubscription?.planName || 'No active plan' }}</p>
        </div>

        <div class="tenant-card-soft p-5">
          <p class="text-[11px] font-bold uppercase tracking-[0.24em] tenant-muted">Last login</p>
          <p class="mt-3 text-lg font-bold tenant-title">
            {{ store.profile()?.lastLoginedAt ? store.formatDate(store.profile()?.lastLoginedAt) : 'No login yet' }}
          </p>
        </div>
      </div>
    </section>
  `
})
export class TenantOverviewSection {
  store = inject(TenantDashboardStore);
}
