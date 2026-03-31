import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { StatusBadge } from '../../shared/components/common/status-badge';

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, StatusBadge],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Permissions</h1>
          <p class="text-slate-400 mt-1">Manage global system permissions</p>
        </div>
        <button class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <span class="material-symbols-rounded">key</span> Create Permission
        </button>
      </div>

      <div class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search permissions..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-200">
          </div>
          <button (click)="loadPermissions()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">Permission Code</th>
                <th class="px-6 py-4 font-medium">Controller / Action</th>
                <th class="px-6 py-4 font-medium">Method</th>
                <th class="px-6 py-4 font-medium">Roles Assigned</th>
                <th class="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              <tr *ngIf="loading()">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading permissions...</p>
                </td>
              </tr>
              <tr *ngIf="!loading() && perms().length === 0">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No permissions found.</p>
                </td>
              </tr>
              <tr *ngFor="let p of perms()" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="font-medium text-white tracking-wide"><span class="px-2 py-1 bg-navy-800 rounded font-mono text-xs">{{p.code}}</span></div>
                  <div class="text-xs text-slate-400 mt-2 line-clamp-1">{{p.description}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-slate-300">{{p.controllerName}}</div>
                  <div class="text-xs text-slate-500 mt-1 font-mono">{{p.actionName}}()</div>
                </td>
                <td class="px-6 py-4">
                  <app-status-badge [status]="p.httpMethod"></app-status-badge>
                  <div class="mt-2"><app-status-badge [status]="p.isActive ? 'Active' : 'Inactive'"></app-status-badge></div>
                </td>
                <td class="px-6 py-4">
                  <span class="px-2.5 py-1 text-xs font-semibold rounded-md bg-navy-800 text-slate-300 outline outline-1 outline-navy-700">
                    {{p.assignedRolesCount || 0}} roles
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">edit</button>
                    <button (click)="toggleActive(p)" class="w-8 h-8 rounded-lg bg-navy-800 text-amber-400 hover:bg-amber-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">toggle_on</button>
                    <button (click)="deletePerm(p.id)" class="w-8 h-8 rounded-lg bg-navy-800 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class Permissions implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);

  loading = signal(false);
  perms = signal<any[]>([]);

  ngOnInit() {
    this.loadPermissions();
  }

  loadPermissions() {
    this.loading.set(true);
    this.api.get<any[]>('/api/platform/permissions/getAll').subscribe({
      next: (res) => {
        this.perms.set(res.data || []);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error loading permissions');
        this.loading.set(false);
      }
    });
  }

  toggleActive(perm: any) {
    this.api.put(`/api/platform/permissions/${perm.id}/toggle-active`, {}).subscribe({
      next: () => {
        this.toast.success('Success', `Toggled permission ${perm.code}`);
        this.loadPermissions();
      },
      error: () => this.toast.error('Error', 'Failed to toggle')
    });
  }

  deletePerm(id: string) {
    if (confirm('Are you sure you want to delete this permission?')) {
      this.api.delete(`/api/platform/permissions/${id}/delete`).subscribe({
        next: () => {
          this.toast.success('Success', 'Permission deleted');
          this.loadPermissions();
        },
        error: () => this.toast.error('Error', 'Failed to delete')
      });
    }
  }
}
