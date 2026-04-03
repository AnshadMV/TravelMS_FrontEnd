import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAuthUser, selectIsTenantUser } from '../../../store/features/auth/selectors';

interface SidebarItem {
  path: string;
  label: string;
  icon: string;
  exact?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-full flex flex-col p-4" [class.text-slate-900]="isTenantUser()" [class.text-white]="!isTenantUser()">
      <div class="flex items-center gap-3 px-2 mb-8 mt-2">
        <div class="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg"
             [class.bg-blue-600]="isTenantUser()"
             [class.shadow-blue-200]="isTenantUser()"
             [class.bg-blue-500]="!isTenantUser()"
             [class.shadow-blue-500/30]="!isTenantUser()">
          {{ isTenantUser() ? 'T' : 'S' }}
        </div>
        <div>
          <span class="font-bold text-xl tracking-wide text-black">
            {{ 'SuperAdmin' }}
          </span>
          <p class="text-xs mt-0.5" [class.text-slate-500]="isTenantUser()" [class.text-slate-400]="!isTenantUser()">
            {{ isTenantUser() ? 'Tenant workspace' : 'Platform operations' }}
          </p>
        </div>
      </div>
      
      <nav class="flex-1 space-y-1">
        <a *ngFor="let item of menuItems()"
           [routerLink]="item.path"
           routerLinkActive
           #rla="routerLinkActive"
           [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
           class="flex w-full items-center gap-3 px-3 py-3 rounded-xl border text-left transition-all duration-200"
           [ngClass]="rla.isActive ? activeItemClasses() : inactiveItemClasses()">
          <span class="text-lg material-symbols-rounded">{{ item.icon }}</span>
          <span class="text-sm">{{ item.label }}</span>
        </a>
      </nav>
    </div>
  `
})
export class Sidebar {
  private store = inject(Store);

  isTenantUser = this.store.selectSignal(selectIsTenantUser);
  currentUser = this.store.selectSignal(selectAuthUser);
  tenantName = computed(() => {
    const user = this.currentUser();
    return user?.tenantName || user?.tenant?.name || user?.organizationName || user?.companyName || '';
  });

  menuItems = computed<SidebarItem[]>(() => this.isTenantUser() ? [
    { path: '/tenant-dashboard', label: 'Overview', icon: 'space_dashboard', exact: true },
    { path: '/tenant-dashboard/staff-workspace', label: 'Staff Workspace', icon: 'groups', exact: true },
    { path: '/tenant-dashboard/verification-center', label: 'Verification Center', icon: 'mark_email_read', exact: true },
    { path: '/tenant-dashboard/permission-summary', label: 'Permission Summary', icon: 'key', exact: true }
  ] : [
    { path: '/dashboard', label: 'Dashboard', icon: 'space_dashboard', exact: true },
    { path: '/tenants', label: 'Tenants', icon: 'business' },
    { path: '/subscriptions', label: 'Subscriptions', icon: 'card_membership', exact: true },
    { path: '/platform-users', label: 'Platform Users', icon: 'admin_panel_settings', exact: true },
    { path: '/permissions', label: 'Permissions', icon: 'key', exact: true },
    { path: '/default-permissions', label: 'Default Roles', icon: 'shield', exact: true },
    { path: '/audit-logs', label: 'Audit Logs', icon: 'history', exact: true }
  ]);

  activeItemClasses(): string {
    if (this.isTenantUser()) {
      return 'border-blue-200 bg-blue-50 text-blue-700 shadow-sm';
    }

    return 'border-blue-500/30 bg-blue-500/10 text-blue-400';
  }

  inactiveItemClasses(): string {
    if (this.isTenantUser()) {
      return 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900';
    }

    return 'border-transparent text-slate-400 hover:bg-navy-800 hover:text-slate-200';
  }
}
