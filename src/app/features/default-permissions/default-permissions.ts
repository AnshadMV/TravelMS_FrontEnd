import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';

@Component({
    selector: 'app-default-permissions',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Default Role Permissions</h1>
          <p class="text-slate-400 mt-1">Configure default access for new tenants</p>
        </div>
      </div>

      <div class="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-4 rounded-xl flex items-start gap-3">
        <span class="material-symbols-rounded">info</span>
        <div>
          <h3 class="font-semibold text-sm">Important Notice</h3>
          <p class="text-xs opacity-90 mt-0.5">Changes made here only affect newly registered tenants. Existing tenants will not have their auto-created roles modified. Use "Global Assign" in Tenant Roles pages to affect existing tenants.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div *ngFor="let role of roles" class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl flex flex-col max-h-[70vh]">
          <div class="p-4 border-b border-navy-800 bg-navy-900/50 flex justify-between items-center">
            <h2 class="text-lg font-semibold text-white tracking-wide">{{role.name}}</h2>
            <button class="bg-navy-800 hover:bg-navy-700 text-blue-400 p-1.5 rounded-lg transition-colors shadow">
              <span class="material-symbols-rounded text-sm">add</span>
            </button>
          </div>
          
          <div class="flex-1 overflow-y-auto p-4 space-y-2 relative">
            <div *ngIf="loading()" class="absolute inset-0 bg-navy-950/50 backdrop-blur-sm z-10 flex items-center justify-center">
               <span class="material-symbols-rounded animate-spin text-3xl text-slate-400">refresh</span>
            </div>
            
            <div *ngIf="!loading() && role.permissions.length === 0" class="text-center py-8 text-slate-500">
               <span class="material-symbols-rounded text-3xl mb-2 opacity-50">format_list_bulleted</span>
               <p class="text-sm">No default permissions assigned.</p>
            </div>
            
            <div *ngFor="let p of role.permissions" class="flex justify-between items-center p-3 rounded-lg border border-navy-800 bg-navy-900/40 hover:bg-navy-800 transition-colors group">
              <div>
                <div class="font-mono text-xs text-slate-200">{{p.code}}</div>
                <div class="text-[10px] text-slate-500 mt-0.5">{{p.controllerName}}.{{p.actionName}}()</div>
              </div>
              <button (click)="remove(role.name, p.id)" class="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 p-1">
                <span class="material-symbols-rounded text-sm">delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DefaultPermissions implements OnInit {
    api = inject(ApiService);
    toast = inject(ToastService);

    loading = signal(false);
    roles = [
        { name: 'TenantAdmin', permissions: [] as any[] },
        { name: 'Guide', permissions: [] as any[] },
        { name: 'Traveler', permissions: [] as any[] }
    ];

    ngOnInit() {
        this.loadDefaults();
    }

    loadDefaults() {
        this.loading.set(true);
        this.api.get<any[]>('/api/platform/default-permissions/getAll').subscribe({
            next: (res) => {
                const data = res.data || [];
                this.roles.forEach(r => {
                    const match = data.find((d: any) => d.roleName === r.name);
                    r.permissions = match ? match.permissions : [];
                });
                this.loading.set(false);
            },
            error: () => {
                this.toast.error('Error loading default permissions');
                this.loading.set(false);
            }
        });
    }

    remove(roleName: string, permissionId: string) {
        if (confirm('Remove this default permission?')) {
            this.api.delete('/api/platform/default-permissions/remove', { roleName, permissionIds: [permissionId] }).subscribe({
                next: () => {
                    this.toast.success('Success', `Permission removed from ${roleName}`);
          this.loadDefaults();
        },
        error: () => this.toast.error('Error', 'Failed to remove')
      });
    }
  }
}
