import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantPermissionSummarySection } from './components/tenant-permission-summary-section';

@Component({
  selector: 'app-tenant-permission-page',
  standalone: true,
  imports: [CommonModule, RouterLink, TenantPermissionSummarySection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-[var(--tenant-text)]">
      <section class="tenant-card p-6 sm:p-8">
        <div class="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div class="max-w-3xl">
            <span class="tenant-chip-accent px-4 py-1 text-[11px] font-bold uppercase tracking-[0.3em]">
              Permission summary
            </span>
            <h1 class="mt-4 text-3xl font-black tracking-tight tenant-title sm:text-4xl">
              Review tenant access
            </h1>
            <p class="mt-4 max-w-2xl text-base leading-7 tenant-muted">
              The same permissions from the authenticated tenant role, now shown in a calmer card system with quick visibility into role and access count.
            </p>

            <div class="mt-6 flex flex-wrap gap-3">
              <a routerLink="/tenant-dashboard" class="tenant-chip px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">arrow_back</span>
                Back to dashboard
              </a>
              <button (click)="store.refreshDashboard()" class="tenant-secondary-button px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.loading()">refresh</span>
                Refresh profile
              </button>
            </div>
          </div>

          <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
            <article *ngFor="let stat of permissionStats()" class="tenant-card-soft p-5">
              <p class="text-sm font-semibold tenant-muted">{{ stat.label }}</p>
              <p class="mt-3 text-2xl font-black tenant-title">{{ stat.value }}</p>
              <p class="mt-2 text-sm leading-6 tenant-muted">{{ stat.caption }}</p>
            </article>
          </div>
        </div>
      </section>

      <app-tenant-permission-summary-section></app-tenant-permission-summary-section>
    </div>
  `
})
export class TenantPermissionPage {
  store = inject(TenantDashboardStore);

  readonly permissionStats = computed(() => [
    {
      label: 'Role',
      value: this.store.primaryRole(),
      caption: 'Primary tenant role from the profile.'
    },
    {
      label: 'Permissions',
      value: `${this.store.permissions().length}`,
      caption: 'Granted permissions in the active session.'
    },
    {
      label: 'Tenant',
      value: this.store.profile()?.tenantName || 'Tenant',
      caption: this.store.profile()?.tenantStatus || 'Tenant workspace'
    }
  ]);
}
