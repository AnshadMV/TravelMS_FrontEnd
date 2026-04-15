import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantDashboardThemeService } from './tenant-dashboard-theme.service';

interface TenantNavItem {
  path: string;
  label: string;
  description: string;
  icon: string;
  exact?: boolean;
}

@Component({
  selector: 'app-tenant-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tenant-app tenant-shell-bg min-h-screen overflow-hidden" [ngClass]="themeService.themeClass()">
      <div class="mx-auto flex min-h-screen max-w-[1900px] gap-4 p-3 lg:p-5">
        <aside class="hidden lg:block lg:w-[300px] lg:flex-shrink-0">
          <div class="tenant-card flex h-full flex-col overflow-hidden px-4 py-5">
            <div class="flex items-start gap-3 border-b border-dashed tenant-surface-divider pb-4">
              <div class="tenant-icon-badge h-12 w-12 shrink-0">
                <span class="material-symbols-rounded text-[26px]">pin_drop</span>
              </div>
              <div class="min-w-0 flex-1">
                <h1 class="truncate text-xl font-black tracking-tight tenant-title">
                  {{ tenantTitle() }}
                </h1>
                <p class="mt-1 text-xs uppercase tracking-[0.28em] tenant-muted">
                  Tenant portal
                </p>
                <p class="mt-2 text-sm tenant-muted">
                  {{ tenantSubtitle() }}
                </p>
              </div>
            </div>

            <nav class="mt-6 flex-1 space-y-2">
              <a
                *ngFor="let item of navItems"
                [routerLink]="item.path"
                routerLinkActive
                #rla="routerLinkActive"
                [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
                (click)="closeSidebar()"
                class="tenant-nav-item"
                [ngClass]="rla.isActive ? 'tenant-nav-item-active' : ''"
              >
                <span class="tenant-icon-badge h-11 w-11 shrink-0">
                  <span class="material-symbols-rounded text-[22px]">{{ item.icon }}</span>
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block text-sm font-semibold">{{ item.label }}</span>
                  <span class="mt-0.5 block text-[11px] leading-4 tenant-muted">{{ item.description }}</span>
                </span>
              </a>
            </nav>

            <div class="mt-6 space-y-4 border-t border-dashed tenant-surface-divider pt-5">
              <div class="rounded-[24px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] px-4 py-4 shadow-sm">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <p class="text-[11px] font-bold uppercase tracking-[0.3em] tenant-muted">Workspace state</p>
                    <p class="mt-2 text-base font-bold tenant-title">{{ store.profile()?.tenantStatus || 'Loading...' }}</p>
                  </div>
                  <span class="tenant-chip-accent px-3 py-1 text-xs font-semibold">
                    {{ store.loading() ? 'Syncing' : 'Ready' }}
                  </span>
                </div>
              </div>

              <div class="rounded-[24px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] px-4 py-4 shadow-sm">
                <div class="grid grid-cols-3 gap-2">
                  <div class="rounded-2xl bg-[var(--tenant-accent-soft)] px-3 py-3">
                    <p class="text-[10px] font-bold uppercase tracking-[0.22em] tenant-muted">Guides</p>
                    <p class="mt-1 text-2xl font-black tenant-title">{{ store.guideCount() }}</p>
                  </div>
                  <div class="rounded-2xl bg-[var(--tenant-accent-soft)] px-3 py-3">
                    <p class="text-[10px] font-bold uppercase tracking-[0.22em] tenant-muted">Travelers</p>
                    <p class="mt-1 text-2xl font-black tenant-title">{{ store.travelerCount() }}</p>
                  </div>
                  <div class="rounded-2xl bg-[var(--tenant-accent-soft)] px-3 py-3">
                    <p class="text-[10px] font-bold uppercase tracking-[0.22em] tenant-muted">Permissions</p>
                    <p class="mt-1 text-2xl font-black tenant-title">{{ store.permissions().length }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div class="flex min-w-0 flex-1 flex-col gap-4">
          <header class="tenant-card sticky top-3 z-30 flex flex-wrap items-center justify-between gap-4 px-4 py-3 lg:px-6">
            <div class="flex min-w-0 items-center gap-3">
              <button
                type="button"
                (click)="toggleSidebar()"
                class="tenant-secondary-button h-11 w-11 lg:hidden"
                aria-label="Open navigation"
              >
                <span class="material-symbols-rounded text-[20px]">menu</span>
              </button>

              <div class="min-w-0">
                <h2 class="truncate text-xl font-black tracking-tight tenant-title sm:text-2xl">
                  {{ tenantTitle() }} Dashboard
                </h2>
                <p class="mt-1 text-sm tenant-muted">
                  {{ tenantSubtitle() }}
                </p>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <span class="tenant-chip px-3 py-2 text-xs font-semibold">
                {{ workspaceStatus() }}
              </span>
              <span class="tenant-chip px-3 py-2 text-xs font-semibold">
                {{ workspaceVerification() }}
              </span>
            </div>
          </header>

          <main class="min-w-0 flex-1 pb-4">
            <router-outlet></router-outlet>
          </main>
        </div>
      </div>

      <div *ngIf="sidebarOpen()" class="fixed inset-0 z-20 bg-slate-950/30 backdrop-blur-[2px] lg:hidden" (click)="closeSidebar()"></div>
      <div
        class="fixed inset-y-3 left-3 z-30 w-[min(88vw,320px)] transition-transform duration-300 lg:hidden"
        [style.transform]="sidebarOpen() ? 'translateX(0)' : 'translateX(-110%)'"
      >
        <div class="tenant-card flex h-full flex-col overflow-hidden px-4 py-5">
          <div class="flex items-start gap-3 border-b border-dashed tenant-surface-divider pb-4">
            <div class="tenant-icon-badge h-12 w-12 shrink-0">
              <span class="material-symbols-rounded text-[26px]">pin_drop</span>
            </div>
            <div class="min-w-0 flex-1">
              <h3 class="truncate text-xl font-black tracking-tight tenant-title">
                {{ tenantTitle() }}
              </h3>
              <p class="mt-1 text-xs uppercase tracking-[0.28em] tenant-muted">Tenant portal</p>
              <p class="mt-2 text-sm tenant-muted">{{ tenantSubtitle() }}</p>
            </div>
            <button type="button" (click)="closeSidebar()" class="tenant-secondary-button h-10 w-10 lg:hidden" aria-label="Close navigation">
              <span class="material-symbols-rounded text-[20px]">close</span>
            </button>
          </div>

          <nav class="mt-6 flex-1 space-y-2">
            <a
              *ngFor="let item of navItems"
              [routerLink]="item.path"
              routerLinkActive
              #mobileRla="routerLinkActive"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
              (click)="closeSidebar()"
              class="tenant-nav-item"
              [ngClass]="mobileRla.isActive ? 'tenant-nav-item-active' : ''"
            >
              <span class="tenant-icon-badge h-11 w-11 shrink-0">
                <span class="material-symbols-rounded text-[22px]">{{ item.icon }}</span>
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-semibold">{{ item.label }}</span>
                <span class="mt-0.5 block text-[11px] leading-4 tenant-muted">{{ item.description }}</span>
              </span>
            </a>
          </nav>

          <div class="mt-6 space-y-4 border-t border-dashed tenant-surface-divider pt-5">
            <div class="rounded-[24px] border tenant-surface-divider bg-[var(--tenant-surface-strong)] px-4 py-4 shadow-sm">
              <div class="grid grid-cols-3 gap-2">
                <div class="rounded-2xl bg-[var(--tenant-accent-soft)] px-3 py-3">
                  <p class="text-[10px] font-bold uppercase tracking-[0.22em] tenant-muted">Guides</p>
                  <p class="mt-1 text-2xl font-black tenant-title">{{ store.guideCount() }}</p>
                </div>
                <div class="rounded-2xl bg-[var(--tenant-accent-soft)] px-3 py-3">
                  <p class="text-[10px] font-bold uppercase tracking-[0.22em] tenant-muted">Travelers</p>
                  <p class="mt-1 text-2xl font-black tenant-title">{{ store.travelerCount() }}</p>
                </div>
                <div class="rounded-2xl bg-[var(--tenant-accent-soft)] px-3 py-3">
                  <p class="text-[10px] font-bold uppercase tracking-[0.22em] tenant-muted">Perms</p>
                  <p class="mt-1 text-2xl font-black tenant-title">{{ store.permissions().length }}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class TenantDashboardLayout implements OnInit {
  readonly store = inject(TenantDashboardStore);
  readonly themeService = inject(TenantDashboardThemeService);
  readonly sidebarOpen = signal(false);

  readonly navItems: TenantNavItem[] = [
    { path: '/tenant-dashboard', label: 'Overview', description: 'At a glance', icon: 'space_dashboard', exact: true },
    { path: '/tenant-dashboard/staff-workspace', label: 'Staff Workspace', description: 'Guides and travelers', icon: 'groups' },
    { path: '/tenant-dashboard/verification-center', label: 'Verification Center', description: 'OTP and status', icon: 'mark_email_read' },
    { path: '/tenant-dashboard/permission-summary', label: 'Permission Summary', description: 'Role access', icon: 'key' },
    { path: '/tenant-dashboard/settings', label: 'Settings', description: 'Profile and theme', icon: 'settings', exact: true }
  ];

  readonly tenantTitle = computed(() => this.store.profile()?.tenantName || this.store.currentUser()?.tenantName || 'Tenant');
  readonly tenantSubtitle = computed(() => this.store.profile()?.code || 'Dedicated tenant workspace');
  readonly workspaceStatus = computed(() => this.store.profile()?.tenantStatus || 'Workspace ready');
  readonly workspaceVerification = computed(() => this.store.profile()?.tenantVerification?.isVerified ? 'Verified' : 'Verification pending');

  ngOnInit(): void {
    this.store.init();
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(value => !value);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

}
