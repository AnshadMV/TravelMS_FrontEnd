import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="h-full flex items-center justify-between px-6"
            [class.text-slate-900]="isTenantUser()"
            [class.text-white]="!isTenantUser()">
      <div class="font-medium flex items-center gap-2" [class.text-slate-600]="isTenantUser()" [class.text-slate-400]="!isTenantUser()">
        <span class="material-symbols-rounded text-xl">{{ isTenantUser() ? 'apartment' : 'admin_panel_settings' }}</span>
        {{ isTenantUser() ? (tenantName() + ' Workspace') : 'Platform Administration' }}
      </div>
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-3">
          <div class="text-right hidden md:block">
            <div class="text-sm font-medium" [class.text-slate-900]="isTenantUser()" [class.text-white]="!isTenantUser()">{{ currentUser()?.email }}</div>
            <div class="text-xs" [class.text-slate-500]="isTenantUser()" [class.text-slate-400]="!isTenantUser()">{{ roleLabel() }}</div>
          </div>
          <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold shadow-inner"
               [class.bg-blue-100]="isTenantUser()"
               [class.text-blue-700]="isTenantUser()"
               [class.bg-navy-700]="!isTenantUser()"
               [class.text-blue-400]="!isTenantUser()">
            {{ (currentUser()?.email?.charAt(0) || 'A') | uppercase }}
          </div>
        </div>
        <div class="w-px h-6" [class.bg-slate-200]="isTenantUser()" [class.bg-navy-800]="!isTenantUser()"></div>
        <button (click)="logout()" class="transition-colors flex items-center gap-2 text-sm font-medium"
                [class.text-slate-500]="isTenantUser()"
                [class.hover:text-red-500]="isTenantUser()"
                [class.text-slate-400]="!isTenantUser()"
                [class.hover:text-red-400]="!isTenantUser()">
          <span class="material-symbols-rounded text-lg">logout</span> Logout
        </button>
      </div>
    </header>
  `
})
export class Topbar {
  auth = inject(AuthService);
  currentUser = this.auth.currentUser;
  isTenantUser = computed(() => this.auth.isTenantUser());
  tenantName = computed(() => {
    const user = this.currentUser();
    return user?.tenantName || user?.tenant?.name || user?.organizationName || user?.companyName || 'Tenant';
  });
  roleLabel = computed(() => {
    const roles = this.auth.getRoleNames(this.currentUser());
    if (!roles.length) {
      return this.isTenantUser() ? 'Tenant User' : 'Platform Admin';
    }

    return roles
      .map(role => role.split(' ').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '))
      .join(', ');
  });

  logout() {
    this.auth.logout();
  }
}
