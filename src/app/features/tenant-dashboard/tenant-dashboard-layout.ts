import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../store/features/auth/actions';
import { selectAuthRoleNames, selectAuthUser, selectIsTenantUser } from '../../store/features/auth/selectors';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { selectTenantTheme, selectTenantUiScale } from '../../store/features/tenant-dashboard/selectors';
import { Toast } from '../../shared/components/toast/toast';
import { formatDate, toInitials } from './tenant-dashboard.utils';

const TENANT_THEME_KEY = 'travelms.tenant.theme';
const TENANT_UI_SCALE_KEY = 'travelms.tenant.uiScale';

interface TenantNavItem {
  key: string;
  path: string;
  label: string;
  icon: string;
  exact?: boolean;
  comingSoon?: boolean;
}

interface TenantNavGroup {
  key: string;
  label: string;
  icon: string;
  items: TenantNavItem[];
}

@Component({
  selector: 'app-tenant-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, Toast],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="tenant-app min-h-screen" [ngClass]="themeClass()" [style.--tenant-ui-scale-factor]="uiScaleFactor()">
      <div class="tenant-shell-bg min-h-screen">
        <div *ngIf="sidebarOpen()" class="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-sm lg:hidden" (click)="closeSidebar()"></div>

        <aside class="tenant-sidebar fixed inset-y-0 left-0 z-50 w-[15.75rem] max-w-[88vw] border-r border-[var(--tenant-sidebar-border)] bg-[var(--tenant-sidebar)]/95 backdrop-blur-xl transition-transform duration-300"
               [ngClass]="sidebarOpen() ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'">
          <div class="flex h-full flex-col px-3 py-4">
            <div class="flex items-center gap-3 px-2">
              <div class="flex h-10 w-10 items-center justify-center rounded-[0.95rem] bg-[var(--tenant-accent-soft)] text-[var(--tenant-accent-strong)] shadow-[0_14px_26px_var(--tenant-accent-strong-soft)]">
                <span class="material-symbols-rounded text-[1.15rem]">location_on</span>
              </div>
              <div class="min-w-0">
                <div class="truncate text-lg font-extrabold tracking-tight tenant-title">Travelie</div>
                <div class="text-xs tenant-muted">{{ workspaceLabel() }}</div>
              </div>
            </div>

            <div class="tenant-sidebar-section-label mt-6 px-2">Workspace</div>

            <nav class="mt-3 space-y-2">
              <section *ngFor="let group of navGroups" class="tenant-nav-group">
                <button
                  type="button"
                  class="tenant-nav-group-toggle"
                  [ngClass]="isGroupActive(group) ? 'tenant-nav-group-toggle-active' : ''"
                  (click)="toggleNavGroup(group.key)">
                  <span class="flex items-center gap-2.5">
                    <span class="material-symbols-rounded text-[1.05rem]">{{ group.icon }}</span>
                    <span class="font-semibold">{{ group.label }}</span>
                  </span>
                  <span class="material-symbols-rounded text-base transition-transform duration-200"
                        [ngClass]="groupExpanded(group.key) ? 'rotate-180' : ''">
                    keyboard_arrow_down
                  </span>
                </button>

                <div class="mt-1 space-y-1 overflow-hidden transition-[max-height,opacity] duration-200"
                     [style.maxHeight]="groupExpanded(group.key) ? '24rem' : '0px'"
                     [style.opacity]="groupExpanded(group.key) ? '1' : '0'">
                  <ng-container *ngFor="let item of group.items">
                    <button *ngIf="item.comingSoon"
                            type="button"
                            class="tenant-nav-item tenant-nav-item-coming-soon font-medium"
                            disabled>
                      <span class="material-symbols-rounded text-[1.15rem]">{{ item.icon }}</span>
                      <span class="truncate">{{ item.label }}</span>
                      <span class="ml-auto tenant-chip px-2 py-1 text-[10px] font-semibold">Soon</span>
                    </button>

                    <a *ngIf="!item.comingSoon"
                       [routerLink]="item.path"
                       class="tenant-nav-item font-medium"
                       [ngClass]="isPathActive(item) ? 'tenant-nav-item-active' : ''"
                       (click)="closeSidebar()">
                      <span class="material-symbols-rounded text-[1.15rem]">{{ item.icon }}</span>
                      <span class="truncate">{{ item.label }}</span>
                    </a>
                  </ng-container>
                </div>
              </section>
            </nav>

            <div class="mt-auto space-y-3">
              <div class="tenant-card-soft overflow-hidden p-3.5">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <div class="text-xs font-semibold uppercase tracking-[0.22em] tenant-muted">Plan</div>
                    <div class="mt-1.5 text-base font-bold tenant-title">{{ planName() }}</div>
                  </div>
                  <div class="tenant-icon-badge h-9 w-9 text-sm">
                    <span class="material-symbols-rounded">workspace_premium</span>
                  </div>
                </div>
                <p class="mt-2.5 text-sm tenant-muted">{{ verificationSummary() }}</p>
                <a routerLink="/tenant-dashboard/profile" class="tenant-chip mt-3 w-full px-3.5 py-2 text-sm font-semibold">
                  Open profile
                </a>
              </div>

              <button type="button"
                      (click)="logout()"
                      class="tenant-secondary-button w-full justify-start px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-base">logout</span>
                Logout
              </button>
            </div>
          </div>
        </aside>

        <div class="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-[15.75rem]">
          <header class="tenant-topbar sticky top-0 z-30 border-b border-[var(--tenant-border)]">
            <div class="flex flex-wrap items-center gap-3 px-[var(--tenant-shell-x)] py-[calc(var(--tenant-shell-y)*0.82)]">
              <div class="flex min-w-[13rem] items-center gap-3">
                <button type="button"
                        (click)="toggleSidebar()"
                        class="tenant-secondary-button h-10 w-10 rounded-[0.95rem] p-0 lg:hidden">
                  <span class="material-symbols-rounded text-base">menu</span>
                </button>
                <div class="min-w-0">
                  <div class="truncate text-xl font-extrabold tracking-tight tenant-title">{{ currentSection() }}</div>
                  <div class="truncate text-sm tenant-muted">{{ tenantSubtitle() }}</div>
                </div>
              </div>

              <div class="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-3">
                <label class="relative min-w-[14rem] flex-1 lg:max-w-[26rem]">
                  <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
                  <input class="tenant-input h-10 pl-10 pr-3.5 text-sm"
                         type="search"
                         placeholder="Search packages, travelers, staff" />
                </label>

                <button type="button" class="tenant-icon-button relative" aria-label="Notifications">
                  <span class="material-symbols-rounded text-[1.1rem]">notifications</span>
                  <span *ngIf="notificationCount()"
                        class="absolute -right-0.5 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--tenant-accent-strong)] px-1 text-[10px] font-bold text-white">
                    {{ notificationCount() }}
                  </span>
                </button>

                <div class="tenant-profile-shell">
                  <div class="hidden min-w-0 text-right sm:block">
                    <div class="truncate text-sm font-semibold tenant-title">{{ profileName() }}</div>
                    <div class="truncate text-xs tenant-muted">{{ roleLabel() }}</div>
                  </div>
                  <div class="flex h-10 w-10 items-center justify-center rounded-[0.95rem] bg-[var(--tenant-accent-soft)] text-sm font-bold text-[var(--tenant-accent-strong)]">
                    {{ initials() }}
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main class="tenant-scrollbar min-h-0 flex-1 overflow-y-auto">
            <router-outlet></router-outlet>
          </main>
        </div>
      </div>

      <app-toast></app-toast>
    </div>
  `
})
export class TenantDashboardLayout {
  private readonly store = inject(Store);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly navGroups: TenantNavGroup[] = [
    {
      key: 'crm',
      label: 'CRM',
      icon: 'monitoring',
      items: [
        { key: 'dashboard', path: '/tenant-dashboard', label: 'Dashboard', icon: 'space_dashboard', exact: true },
        { key: 'comingSoon', path: '', label: 'Will Coming Soon', icon: 'schedule', comingSoon: true }
      ]
    },
    {
      key: 'directory',
      label: 'Directory',
      icon: 'folder_shared',
      items: [
        { key: 'packages', path: '/tenant-dashboard/packages', label: 'Packages', icon: 'inventory_2' },
        { key: 'guiders', path: '/tenant-dashboard/staff', label: 'Guiders', icon: 'groups' },
        { key: 'employees', path: '/tenant-dashboard/employees', label: 'Employees', icon: 'badge' },
        { key: 'travelers', path: '/tenant-dashboard/travelers', label: 'Travelers', icon: 'luggage' },
        { key: 'vendors', path: '/tenant-dashboard/vendors', label: 'Vendors', icon: 'storefront' },
        { key: 'inventories', path: '/tenant-dashboard/inventories', label: 'Inventories', icon: 'warehouse' }
      ]
    },
    {
      key: 'system',
      label: 'System',
      icon: 'settings',
      items: [
        { key: 'profile', path: '/tenant-dashboard/profile', label: 'Profile', icon: 'person' },
        { key: 'settings', path: '/tenant-dashboard/settings', label: 'Setting', icon: 'tune' }
      ]
    }
  ];
  readonly navGroupState = signal<Record<string, boolean>>({
    crm: true,
    directory: true,
    system: true
  });

  readonly themeOptions = [
    { label: 'Sky', value: 'sky' as const, color: '#5a8cff' },
    { label: 'Sage', value: 'sage' as const, color: '#2fa886' },
    { label: 'Sunset', value: 'sunset' as const, color: '#ff8a58' }
  ];

  readonly currentUser = this.store.selectSignal(selectAuthUser);
  readonly roleNames = this.store.selectSignal(selectAuthRoleNames);
  readonly isTenantUser = this.store.selectSignal(selectIsTenantUser);
  readonly theme = this.store.selectSignal(selectTenantTheme);
  readonly uiScale = this.store.selectSignal(selectTenantUiScale);
  readonly sidebarOpen = signal(false);

  readonly themeClass = computed(() => `tenant-theme-${this.theme()}`);
  readonly uiScaleFactor = computed(() => String(this.uiScale() / 100));
  readonly uiScaleLabel = computed(() => {
    const scale = this.uiScale();
    if (scale <= 90) {
      return 'Compact';
    }

    if (scale >= 102) {
      return 'Large';
    }

    return 'Balanced';
  });
  readonly tenantName = computed(() => this.currentUser()?.tenantName || 'Tenant workspace');
  readonly profileName = computed(() => {
    const user = this.currentUser();

    return user?.fullName || user?.name || user?.displayName || user?.email || user?.tenantName || 'Workspace user';
  });
  readonly initials = computed(() => toInitials(this.currentUser()?.tenantName || this.currentUser()?.code || 'Tenant'));
  readonly roleLabel = computed(() => {
    const roles = this.roleNames();
    if (!roles.length) {
      return 'Tenant operator';
    }

    return roles
      .map(role => role.split(' ').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '))
      .join(' / ');
  });
  readonly planName = computed(() => this.currentUser()?.tenantSubscription?.planName || 'No active plan');
  readonly workspaceLabel = computed(() => this.currentUser()?.code || 'Tenant workspace');
  readonly notificationCount = computed(() => {
    const user = this.currentUser();
    let count = 0;

    if (!user?.tenantVerification?.isVerified) {
      count += 1;
    }

    if (!user?.tenantSubscription?.planName) {
      count += 1;
    }

    if (!user?.lastLoginedAt) {
      count += 1;
    }

    return count;
  });
  readonly verificationSummary = computed(() => {
    const verification = this.currentUser()?.tenantVerification;
    if (!verification?.isVerified) {
      return 'Email verification is still pending for this workspace.';
    }

    return `${verification.verificationLevel || 'Verified'} since ${formatDate(verification.verifiedOn)}`;
  });

  constructor() {
    effect(() => {
      if (!this.isTenantUser() && this.currentUser()) {
        void this.router.navigate(['/dashboard']);
      }
    });

    effect(() => {
      if (!this.isBrowser) {
        return;
      }

      window.localStorage.setItem(TENANT_THEME_KEY, this.theme());
    });

    effect(() => {
      if (!this.isBrowser) {
        return;
      }

      window.localStorage.setItem(TENANT_UI_SCALE_KEY, String(this.uiScale()));
    });

    if (this.isBrowser) {
      const savedTheme = window.localStorage.getItem(TENANT_THEME_KEY);
      if (savedTheme === 'sky' || savedTheme === 'sage' || savedTheme === 'sunset') {
        this.store.dispatch(TenantDashboardActions.setTheme({ theme: savedTheme }));
      }

      const savedScale = Number(window.localStorage.getItem(TENANT_UI_SCALE_KEY));
      if (!Number.isNaN(savedScale) && savedScale >= 86 && savedScale <= 106) {
        this.store.dispatch(TenantDashboardActions.setUiScale({ uiScale: savedScale }));
      }
    }
  }

  currentSection(): string {
    const current = this.navGroups
      .flatMap(group => group.items)
      .filter(item => !item.comingSoon)
      .sort((a, b) => b.path.length - a.path.length)
      .find(item => this.router.url === item.path || this.router.url.startsWith(`${item.path}/`));

    return current?.label || 'Dashboard';
  }

  groupExpanded(groupKey: string): boolean {
    return !!this.navGroupState()[groupKey];
  }

  toggleNavGroup(groupKey: string): void {
    this.navGroupState.update(state => ({
      ...state,
      [groupKey]: !state[groupKey]
    }));
  }

  isPathActive(item: TenantNavItem): boolean {
    const exact = item.exact ?? false;
    return exact ? this.router.url === item.path : this.router.url === item.path || this.router.url.startsWith(`${item.path}/`);
  }

  isGroupActive(group: TenantNavGroup): boolean {
    return group.items.some(item => !item.comingSoon && this.isPathActive(item));
  }

  tenantSubtitle(): string {
    const user = this.currentUser();
    if (!user) {
      return 'Syncing tenant profile...';
    }

    return `${user.code || 'Workspace'} | Last login ${formatDate(user.lastLoginedAt, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    })}`;
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  setTheme(theme: 'sky' | 'sage' | 'sunset'): void {
    this.store.dispatch(TenantDashboardActions.setTheme({ theme }));
  }

  setUiScale(uiScale: number): void {
    this.store.dispatch(TenantDashboardActions.setUiScale({ uiScale }));
  }

  setUiScaleFromEvent(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.setUiScale(value);
    }
  }

  adjustUiScale(delta: number): void {
    this.setUiScale(this.uiScale() + delta);
  }

  logout(): void {
    this.store.dispatch(AuthActions.logout());
  }
}
