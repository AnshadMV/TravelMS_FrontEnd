import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TenantDashboardStore } from '../../../features/tenant-dashboard/tenant-dashboard.store';

interface SidebarItem {
    path: string;
    label: string;
    icon: string;
    sectionId?: string;
}

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule],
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
          <span class="font-bold text-xl tracking-wide" [class.text-slate-900]="isTenantUser()" [class.text-white]="!isTenantUser()">
            {{ isTenantUser() ? (tenantName() || 'Tenant Space') : 'SuperAdmin' }}
          </span>
          <p class="text-xs mt-0.5" [class.text-slate-500]="isTenantUser()" [class.text-slate-400]="!isTenantUser()">
            {{ isTenantUser() ? 'Tenant workspace' : 'Platform operations' }}
          </p>
        </div>
      </div>
      
      <nav class="flex-1 space-y-1">
        <button *ngFor="let item of menuItems()"
                type="button"
                (click)="navigate(item)"
                class="flex w-full items-center gap-3 px-3 py-3 rounded-xl border text-left transition-all duration-200"
                [ngClass]="getItemClasses(item)">
          <span class="text-lg material-symbols-rounded">{{ item.icon }}</span>
          <span class="text-sm">{{ item.label }}</span>
        </button>
      </nav>
    </div>
  `
})
export class Sidebar {
    private auth = inject(AuthService);
    private router = inject(Router);
    private tenantStore = inject(TenantDashboardStore);

    isTenantUser = computed(() => this.auth.isTenantUser());
    tenantName = computed(() => {
        const user = this.auth.currentUser();
        return user?.tenantName || user?.tenant?.name || user?.organizationName || user?.companyName || '';
    });

    menuItems = computed<SidebarItem[]>(() => this.isTenantUser() ? [
        { path: '/tenant-dashboard', sectionId: 'tenant-overview', label: 'Overview', icon: 'space_dashboard' },
        { path: '/tenant-dashboard', sectionId: 'staff-workspace', label: 'Staff Workspace', icon: 'groups' },
        { path: '/tenant-dashboard', sectionId: 'verification-center', label: 'Verification Center', icon: 'mark_email_read' },
        { path: '/tenant-dashboard', sectionId: 'permission-summary', label: 'Permission Summary', icon: 'key' }
    ] : [
        { path: '/dashboard', label: 'Dashboard', icon: 'space_dashboard' },
        { path: '/tenants', label: 'Tenants', icon: 'business' },
        { path: '/subscriptions', label: 'Subscriptions', icon: 'card_membership' },
        { path: '/platform-users', label: 'Platform Users', icon: 'admin_panel_settings' },
        { path: '/permissions', label: 'Permissions', icon: 'key' },
        { path: '/default-permissions', label: 'Default Roles', icon: 'shield' },
        { path: '/audit-logs', label: 'Audit Logs', icon: 'history' }
    ]);

    navigate(item: SidebarItem) {
        if (this.isTenantUser() && item.sectionId) {
            this.tenantStore.setActiveSection(item.sectionId);
            if (this.router.url.startsWith('/tenant-dashboard')) {
                this.scrollToSection(item.sectionId);
                return;
            }

            this.router.navigate(['/tenant-dashboard']).then(() => setTimeout(() => this.scrollToSection(item.sectionId!), 50));
            return;
        }

        this.router.navigate([item.path]);
    }

    getItemClasses(item: SidebarItem): string {
        if (this.isTenantUser()) {
            const active = this.tenantStore.activeSection() === item.sectionId;
            return active
                ? 'border-blue-200 bg-blue-50 text-blue-700 shadow-sm'
                : 'border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900';
        }

        const active = this.router.url.startsWith(item.path);
        return active
            ? 'border-blue-500/30 bg-blue-500/10 text-blue-400'
            : 'border-transparent text-slate-400 hover:bg-navy-800 hover:text-slate-200';
    }

    private scrollToSection(sectionId: string) {
        const section = document.getElementById(sectionId);
        section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
