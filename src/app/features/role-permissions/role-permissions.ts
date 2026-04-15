import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { StatusBadge } from '../../shared/components/common/status-badge';

@Component({
  selector: 'app-role-permissions',
  standalone: true,
  imports: [CommonModule, StatusBadge, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <div class="flex items-center gap-2 text-sm text-blue-400 font-medium mb-2">
            <a routerLink="/tenants" class="hover:underline flex items-center gap-1"><span class="material-symbols-rounded text-sm">arrow_back</span> Tenants</a>
            <span class="text-slate-600">/</span>
            <span class="text-slate-400">Tenant Roles</span>
          </div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Tenant Roles & Permissions</h1>
          <p class="text-slate-400 mt-1">Manage custom roles for tenant {{tenantId}}</p>
        </div>
        <div class="flex gap-3">
          <button
            type="button"
            (click)="showGlobalAssignUnavailable()"
            class="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2">
            <span class="material-symbols-rounded">public</span> Global Assign
          </button>
        </div>
      </div>

      <div class="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
        This page currently loads tenant role permissions, but update actions are not wired to a backend mutation endpoint in this frontend yet.
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Roles List -->
        <div class="col-span-1 border border-navy-800 rounded-2xl bg-navy-950 overflow-hidden shadow-xl flex flex-col h-[calc(100vh-12rem)]">
          <div class="p-4 border-b border-navy-800 bg-navy-900/50">
            <h2 class="text-lg font-semibold text-white">Roles</h2>
          </div>
          <div class="flex-1 overflow-y-auto p-2 space-y-2">
            <div *ngIf="loadingRoles()" class="text-center p-8 text-slate-500">
              <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
            </div>
            <button *ngFor="let r of roles()" 
                    (click)="selectRole(r)"
                    class="w-full text-left p-4 rounded-xl border border-transparent hover:bg-navy-800 hover:border-navy-700 transition-all focus:outline-none"
                    [class.bg-blue-500_10]="selectedRole()?.id === r.id"
                    [class.border-blue-500_30]="selectedRole()?.id === r.id">
              <div class="flex justify-between items-start mb-2">
                <span class="font-medium" [class.text-blue-400]="selectedRole()?.id === r.id" [class.text-slate-200]="selectedRole()?.id !== r.id">{{r.name}}</span>
                <span *ngIf="r.isSystemRole" class="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">System</span>
              </div>
              <div class="flex gap-2">
                <app-status-badge [status]="r.isActive ? 'Active' : 'Inactive'"></app-status-badge>
                <span class="text-xs text-slate-500 mt-1">{{r.permissionCount || 0}} Permissions</span>
              </div>
            </button>
          </div>
        </div>

        <!-- Role Permissions Mapping -->
        <div class="col-span-1 lg:col-span-2 border border-navy-800 rounded-2xl bg-navy-950 overflow-hidden shadow-xl flex flex-col h-[calc(100vh-12rem)] relative">
          <div *ngIf="!selectedRole()" class="absolute inset-0 z-10 bg-navy-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-slate-500">
            <span class="material-symbols-rounded text-6xl mb-4 opacity-50">arrow_back</span>
            <p class="text-lg">Select a role to manage permissions</p>
          </div>

          <div class="p-4 border-b border-navy-800 bg-navy-900/50 flex justify-between items-center">
            <div>
              <h2 class="text-lg font-semibold text-white">Role: <span class="text-blue-400">{{selectedRole()?.name}}</span></h2>
            </div>
            <div class="flex gap-2">
               <button class="bg-navy-800 hover:bg-navy-700 text-slate-300 px-3 py-1.5 rounded-md text-sm transition">Select All</button>
            </div>
          </div>

          <div class="flex-1 overflow-hidden flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-navy-800">
            <!-- Assigned -->
            <div class="flex-1 flex flex-col h-full bg-navy-900/20">
              <div class="p-3 bg-green-500/10 border-b border-navy-800 text-green-400 font-medium text-sm flex justify-between">
                <span>Assigned Permissions ({{assignedPerms().length}})</span>
              </div>
              <div class="flex-1 overflow-y-auto p-2 text-sm text-slate-300">
                <div *ngIf="loadingPerms()" class="text-center p-8 text-slate-500">
                  <span class="material-symbols-rounded animate-spin">refresh</span>
                </div>
                <div *ngFor="let p of assignedPerms()" class="flex items-center justify-between p-2 rounded hover:bg-navy-800 group">
                  <div>
                    <div class="font-mono text-xs text-white">{{p.code}}</div>
                    <div class="text-[10px] text-slate-500">{{p.controllerName}}.{{p.actionName}}()</div>
                  </div>
                  <button
                    type="button"
                    (click)="showRolePermissionUpdateUnavailable()"
                    class="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                    <span class="material-symbols-rounded text-sm relative top-1">remove_circle</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Available -->
            <div class="flex-1 flex flex-col h-full bg-navy-900/20">
              <div class="p-3 bg-slate-800 border-b border-navy-800 text-slate-300 font-medium text-sm flex justify-between">
                <span>Available Permissions ({{availablePerms().length}})</span>
              </div>
              <div class="flex-1 overflow-y-auto p-2 text-sm text-slate-300">
                <div *ngIf="loadingPerms()" class="text-center p-8 text-slate-500">
                  <span class="material-symbols-rounded animate-spin">refresh</span>
                </div>
                <div *ngFor="let p of availablePerms()" class="flex items-center justify-between p-2 rounded hover:bg-navy-800 group">
                  <div>
                    <div class="font-mono text-xs text-white">{{p.code}}</div>
                    <div class="text-[10px] text-slate-500">{{p.controllerName}}.{{p.actionName}}()</div>
                  </div>
                  <button
                    type="button"
                    (click)="showRolePermissionUpdateUnavailable()"
                    class="text-slate-500 hover:text-green-400 opacity-0 group-hover:opacity-100 transition-all">
                    <span class="material-symbols-rounded text-sm relative top-1">add_circle</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div class="p-4 border-t border-navy-800 bg-navy-900/80 flex justify-end gap-3 backdrop-blur-md">
            <button
              type="button"
              (click)="showSaveUnavailable()"
              class="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RolePermissions implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);
  route = inject(ActivatedRoute);

  tenantId = '';
  loadingRoles = signal(false);
  loadingPerms = signal(false);
  roles = signal<any[]>([]);
  selectedRole = signal<any>(null);

  assignedPerms = signal<any[]>([]);
  availablePerms = signal<any[]>([]); // Simulation of all perms - assigned perms

  ngOnInit() {
    this.tenantId = this.route.snapshot.paramMap.get('id') || '';
    if (this.tenantId) {
      this.loadRoles();
    }
  }

  loadRoles() {
    this.loadingRoles.set(true);
    this.api.get<any[]>(`/api/platform/tenants/${this.tenantId}/roles/getAll`).subscribe({
      next: (res) => {
        this.roles.set(res.data || []);
        this.loadingRoles.set(false);
      },
      error: () => {
        this.toast.error('Error loading roles');
        this.loadingRoles.set(false);
      }
    });
  }

  selectRole(role: any) {
    this.selectedRole.set(role);
    this.loadPermissionsForRole(role.id);
  }

  loadPermissionsForRole(roleId: string) {
    this.loadingPerms.set(true);
    this.api.get<any[]>(`/api/platform/tenants/${this.tenantId}/roles/${roleId}/permissions/getByRole`).subscribe({
      next: (res) => {
        const assigned = res.data || [];
        this.assignedPerms.set(assigned);
        this.fetchAndComputeAvailable(assigned);
      },
      error: () => {
        this.toast.error('Error loading role permissions');
        this.loadingPerms.set(false);
      }
    });
  }

  fetchAndComputeAvailable(assigned: any[]) {
    this.api.get<any[]>('/api/platform/permissions/getAll').subscribe({
      next: (res) => {
        const all = res.data || [];
        const assignedIds = new Set(assigned.map(a => a.id));
        this.availablePerms.set(all.filter((p: any) => !assignedIds.has(p.id)));
        this.loadingPerms.set(false);
      },
      error: () => this.loadingPerms.set(false)
    });
  }

  showGlobalAssignUnavailable() {
    this.toast.error('Not available', 'Global Assign is not wired to a tenant-role update API in this frontend yet.');
  }

  showRolePermissionUpdateUnavailable() {
    this.toast.error('Not available', 'Add/remove actions are not connected to a tenant-role permission update endpoint yet.');
  }

  showSaveUnavailable() {
    this.toast.error('Not available', 'Save Changes has no backend mutation endpoint wired in this frontend yet.');
  }
}
