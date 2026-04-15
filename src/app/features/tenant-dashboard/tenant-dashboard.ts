import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantOverviewSection } from './components/tenant-overview-section';

@Component({
  selector: 'app-tenant-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, TenantOverviewSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-5 text-[var(--tenant-text)]">
      <section class="tenant-card relative overflow-hidden p-6 sm:p-7 lg:p-8">
        <div class="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-[var(--tenant-accent-soft)] blur-3xl"></div>
        <div class="absolute left-1/4 top-12 h-24 w-24 rounded-full bg-white/50 blur-3xl"></div>

        <div class="relative flex flex-col gap-7 xl:flex-row xl:items-end xl:justify-between">
          <div class="max-w-3xl">
            <div class="flex flex-wrap items-center gap-3">
              <span class="tenant-chip-accent px-4 py-1 text-[11px] font-bold uppercase tracking-[0.3em]">
                Tenant Dashboard
              </span>
              <span class="tenant-chip px-4 py-1 text-sm font-semibold">
                {{ store.profile()?.code || 'Workspace code pending' }}
              </span>
            </div>

            <h1 class="mt-5 text-3xl font-black tracking-tight tenant-title sm:text-4xl">
              {{ store.profile()?.tenantName || 'Tenant Workspace' }}
            </h1>

            <p class="mt-4 max-w-2xl text-sm leading-6 tenant-muted">
              Quick look at the tenant workspace essentials. Profile details, role controls, and theme settings now live in Settings.
            </p>

            <div class="mt-6 flex flex-wrap gap-3">
              <button (click)="store.refreshDashboard()" class="tenant-primary-button px-5 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.loading()">refresh</span>
                Refresh dashboard
              </button>
              <a routerLink="/tenant-dashboard/staff-workspace" class="tenant-chip px-5 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">groups</span>
                Staff workspace
              </a>
              <a routerLink="/tenant-dashboard/verification-center" class="tenant-chip px-5 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">mark_email_read</span>
                Verification center
              </a>
              <a routerLink="/tenant-dashboard/settings" class="tenant-chip px-5 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">settings</span>
                Settings
              </a>
            </div>
          </div>

          <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
            <article *ngFor="let stat of dashboardHighlights()" class="tenant-card-soft p-5">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-semibold tenant-muted">{{ stat.label }}</p>
                  <p class="mt-3 text-2xl font-black tenant-title">{{ stat.value }}</p>
                  <p class="mt-2 text-sm leading-6 tenant-muted">{{ stat.caption }}</p>
                </div>
                <div class="tenant-icon-badge h-12 w-12">
                  <span class="material-symbols-rounded text-[22px]">{{ stat.icon }}</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section class="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.7fr)]">
        <app-tenant-overview-section></app-tenant-overview-section>

        <div class="tenant-card p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold tenant-title">Quick links</h2>
              <p class="mt-1 text-sm tenant-muted">
                Open the main tenant actions.
              </p>
            </div>
            <button (click)="store.refreshDashboard()" class="tenant-secondary-button px-4 py-2 text-sm font-semibold">
              <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.loading()">refresh</span>
              Refresh
            </button>
          </div>

          <div class="mt-5 space-y-3">
            <a
              *ngFor="let action of quickActions"
              [routerLink]="action.path"
              class="group block rounded-[22px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] p-4 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div class="flex items-start gap-3">
                <span class="tenant-icon-badge h-11 w-11 shrink-0">
                  <span class="material-symbols-rounded text-[22px]">{{ action.icon }}</span>
                </span>
                <div class="min-w-0">
                  <h3 class="text-base font-bold tenant-title">{{ action.label }}</h3>
                  <p class="mt-2 text-sm leading-6 tenant-muted">{{ action.description }}</p>
                </div>
              </div>
            </a>
          </div>
        </div>
      </section>
    </div>
  `
})
export class TenantDashboard {
  store = inject(TenantDashboardStore);

  readonly dashboardHighlights = computed(() => [
    {
      label: 'Plan',
      value: this.store.profile()?.tenantSubscription?.planName || 'No active plan',
      caption: this.store.profile()?.tenantSubscription?.planEndOn
        ? `Ends ${this.store.formatDate(this.store.profile()?.tenantSubscription?.planEndOn)}`
        : 'Plan not configured',
      icon: 'workspace_premium'
    },
    {
      label: 'Tenant status',
      value: this.store.profile()?.tenantStatus || 'Awaiting sync',
      caption: this.store.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Pending verification',
      icon: 'verified'
    },
    {
      label: 'Active staff',
      value: `${this.store.activeStaffCount()}`,
      caption: `${this.store.guideCount()} guides | ${this.store.travelerCount()} travelers`,
      icon: 'groups'
    }
  ]);

  readonly quickActions = [
    { path: '/tenant-dashboard/staff-workspace', label: 'Staff Workspace', icon: 'groups', description: 'Create and manage guides and travelers.' },
    { path: '/tenant-dashboard/verification-center', label: 'Verification', icon: 'mark_email_read', description: 'Send and confirm the tenant OTP.' },
    { path: '/tenant-dashboard/settings', label: 'Settings', icon: 'settings', description: 'Profile, theme, and role overview.' }
  ];
}
