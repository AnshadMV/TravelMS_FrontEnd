import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../store/features/auth/actions';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantDashboardThemeService } from './tenant-dashboard-theme.service';

@Component({
  selector: 'app-tenant-settings-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-5 text-[var(--tenant-text)]">
      <section class="tenant-card p-6 sm:p-7">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div class="max-w-3xl">
            <div class="flex flex-wrap items-center gap-2">
              <span class="tenant-chip-accent px-4 py-1 text-[11px] font-bold uppercase tracking-[0.3em]">
                Settings
              </span>
              <span class="tenant-chip px-4 py-1 text-sm font-semibold">
                {{ store.profile()?.code || 'Workspace code pending' }}
              </span>
            </div>

            <h1 class="mt-4 text-3xl font-black tracking-tight tenant-title sm:text-4xl">
              Workspace settings
            </h1>
            <p class="mt-3 max-w-2xl text-sm leading-6 tenant-muted">
              Keep the tenant profile, theme, and role access in one place. Everything here is refreshed from the dashboard profile API.
            </p>
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="button" (click)="refreshProfile()" class="tenant-secondary-button px-4 py-2 text-sm font-semibold">
              <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.loading()">refresh</span>
              Refresh profile
            </button>
            <a routerLink="/tenant-dashboard" class="tenant-chip px-4 py-2 text-sm font-semibold">
              <span class="material-symbols-rounded text-[18px]">arrow_back</span>
              Dashboard
            </a>
          </div>
        </div>
      </section>

      <section class="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div class="space-y-5">
          <section class="tenant-card p-6">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-xl font-bold tenant-title">Profile view</h2>
                <p class="mt-1 text-sm tenant-muted">Key session details from the dashboard profile request.</p>
              </div>
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--tenant-accent-soft)] text-base font-black text-[var(--tenant-accent-strong)]">
                {{ profileInitial() }}
              </div>
            </div>

            <div class="mt-5 flex flex-wrap gap-2">
              <span class="tenant-chip px-3 py-1 text-xs font-semibold">
                {{ store.primaryRole() }}
              </span>
              <span class="tenant-chip px-3 py-1 text-xs font-semibold">
                {{ store.roleOverview().length }} roles
              </span>
              <span class="tenant-chip px-3 py-1 text-xs font-semibold">
                {{ profileVerificationLabel() }}
              </span>
            </div>

            <div class="mt-5 grid gap-3 sm:grid-cols-2">
              <div *ngFor="let field of profileFields()" class="rounded-[22px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] p-4">
                <p class="text-[11px] font-bold uppercase tracking-[0.22em] tenant-muted">{{ field.label }}</p>
                <p class="mt-2 break-words text-sm font-semibold tenant-title">{{ field.value }}</p>
              </div>
            </div>
          </section>

          <section class="tenant-card p-6">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-xl font-bold tenant-title">Theme changer</h2>
                <p class="mt-1 text-sm tenant-muted">Pick a palette for this tenant workspace.</p>
              </div>
              <button type="button" (click)="themeService.cycleTheme()" class="tenant-chip px-3 py-2 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">shuffle</span>
                Cycle
              </button>
            </div>

            <div class="mt-5 grid gap-3 sm:grid-cols-3">
              <button
                *ngFor="let theme of themeService.themes"
                type="button"
                (click)="themeService.setTheme(theme.id)"
                class="flex min-h-[92px] items-end justify-between rounded-[22px] border px-4 py-3 text-left text-white transition-all duration-200"
                [class.ring-2]="theme.id === themeService.themeId()"
                [class.ring-offset-2]="theme.id === themeService.themeId()"
                [class.ring-offset-white]="theme.id === themeService.themeId()"
                [style.background]="theme.preview"
                [style.borderColor]="theme.id === themeService.themeId() ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.35)'"
                [style.boxShadow]="theme.id === themeService.themeId() ? '0 14px 32px rgba(15, 23, 42, 0.14)' : 'none'"
                [title]="theme.label"
              >
                <span class="text-sm font-semibold drop-shadow">{{ theme.label }}</span>
                <span class="material-symbols-rounded text-[20px] drop-shadow">{{ theme.icon }}</span>
              </button>
            </div>

            <div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm tenant-muted">
              <span>Active theme: {{ themeService.activeTheme().label }}</span>
              <span>{{ themeService.activeTheme().shortLabel }} palette</span>
            </div>
          </section>
        </div>

        <div class="space-y-5">
          <section class="tenant-card p-6">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-xl font-bold tenant-title">Role overview</h2>
                <p class="mt-1 text-sm tenant-muted">Synced from the dashboard profile API.</p>
              </div>
              <span class="tenant-chip px-3 py-1 text-xs font-semibold">
                {{ store.roleOverview().length }} roles
              </span>
            </div>

            <div class="mt-5 space-y-3">
              <article *ngFor="let role of store.roleOverview()" class="rounded-[22px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] p-4">
                <div class="flex items-center justify-between gap-3">
                  <div class="min-w-0">
                    <p class="text-sm font-bold tenant-title">{{ role.roleName }}</p>
                    <p class="mt-1 text-xs tenant-muted">{{ role.permissionCount }} permissions</p>
                  </div>
                  <span *ngIf="role.isPrimary" class="tenant-chip-accent px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em]">
                    Primary
                  </span>
                </div>

                <div class="mt-3 flex flex-wrap gap-2">
                  <span *ngFor="let permission of role.permissions.slice(0, 4)" class="tenant-chip px-2.5 py-1 text-xs font-semibold">
                    {{ permission }}
                  </span>
                  <span *ngIf="role.permissionCount > 4" class="tenant-chip px-2.5 py-1 text-xs font-semibold">
                    +{{ role.permissionCount - 4 }} more
                  </span>
                </div>
              </article>

              <div *ngIf="!store.roleOverview().length" class="rounded-[22px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] px-4 py-5 text-sm tenant-muted">
                No role data returned from the dashboard profile API yet.
              </div>
            </div>
          </section>

          <section class="tenant-card p-6">
            <div class="flex items-center justify-between gap-3">
              <div class="min-w-0">
                <h2 class="text-xl font-bold tenant-title">Logout</h2>
                <p class="mt-1 text-sm tenant-muted">End the current tenant session.</p>
              </div>
              <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--tenant-accent-soft)] text-[var(--tenant-accent-strong)]">
                <span class="material-symbols-rounded text-[22px]">logout</span>
              </div>
            </div>

            <button
              type="button"
              (click)="logout()"
              class="tenant-secondary-button mt-5 w-full px-4 py-3 text-sm font-semibold text-rose-700 hover:border-rose-200 hover:text-rose-800"
            >
              <span class="material-symbols-rounded text-[18px]">logout</span>
              Logout
            </button>
          </section>
        </div>
      </section>
    </div>
  `
})
export class TenantSettingsPage {
  readonly store = inject(TenantDashboardStore);
  readonly themeService = inject(TenantDashboardThemeService);
  private readonly authStore = inject(Store);

  readonly profileInitial = computed(() =>
    (this.store.currentUser()?.email || this.store.profile()?.email || 'T').charAt(0).toUpperCase()
  );

  readonly profileVerificationLabel = computed(() =>
    this.store.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Pending'
  );

  readonly profileFields = computed(() => {
    const profile = this.store.profile();
    const currentUser = this.store.currentUser();

    return [
      { label: 'Email', value: currentUser?.email || profile?.email || 'Not available' },
      { label: 'Tenant', value: profile?.tenantName || currentUser?.tenantName || 'Tenant workspace' },
      { label: 'Subscription', value: profile?.tenantSubscription?.planName || 'No active plan' },
      { label: 'Last login', value: profile?.lastLoginedAt ? this.store.formatDate(profile.lastLoginedAt) : 'No login yet' }
    ];
  });

  refreshProfile(): void {
    this.store.refreshDashboard();
  }

  logout(): void {
    this.authStore.dispatch(AuthActions.logout());
  }
}
