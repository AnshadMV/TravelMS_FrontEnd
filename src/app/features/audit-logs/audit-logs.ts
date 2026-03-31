import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { StatusBadge } from '../../shared/components/common/status-badge';
import { ToastService } from '../../shared/services/toast.service';

@Component({
    selector: 'app-audit-logs',
    standalone: true,
    imports: [CommonModule, StatusBadge],
    template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Audit Logs</h1>
          <p class="text-slate-400 mt-1">Review system and user activity</p>
        </div>
      </div>

      <div class="flex border-b border-navy-800 space-x-8">
        <button [class.text-blue-500]="activeTab() === 'global'" [class.border-blue-500]="activeTab() === 'global'" [class.border-transparent]="activeTab() !== 'global'" [class.text-slate-400]="activeTab() !== 'global'" (click)="setTab('global')" class="pb-3 px-1 border-b-2 font-medium transition-colors hover:text-slate-200">
          Global Audit
        </button>
        <button [class.text-blue-500]="activeTab() === 'logins'" [class.border-blue-500]="activeTab() === 'logins'" [class.border-transparent]="activeTab() !== 'logins'" [class.text-slate-400]="activeTab() !== 'logins'" (click)="setTab('logins')" class="pb-3 px-1 border-b-2 font-medium transition-colors hover:text-slate-200">
          Login Audit
        </button>
      </div>

      <!-- Global Audit -->
      <div *ngIf="activeTab() === 'global'" class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex gap-4 items-center bg-navy-900/50">
          <!-- Filters placeholder -->
          <div class="flex-1 flex gap-4 opacity-50 pointer-events-none">
            <input type="date" class="px-3 py-2 bg-navy-950 border border-navy-800 rounded-lg text-sm text-white">
            <select class="px-3 py-2 bg-navy-950 border border-navy-800 rounded-lg text-sm text-white"><option>All Actions</option></select>
          </div>
          <button (click)="loadGlobal()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">Timestamp</th>
                <th class="px-6 py-4 font-medium">User / Tenant</th>
                <th class="px-6 py-4 font-medium">Service / Action</th>
                <th class="px-6 py-4 font-medium">Entity</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              <tr *ngIf="loading()">
                <td colspan="4" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading audit logs...</p>
                </td>
              </tr>
              <tr *ngIf="!loading() && logs().length === 0">
                <td colspan="4" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No audit logs available.</p>
                </td>
              </tr>
              <tr *ngFor="let l of logs()" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="text-slate-300 font-medium">{{l.date | date:'shortDate'}}</div>
                  <div class="text-xs text-slate-500">{{l.date | date:'mediumTime'}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-white">{{l.userEmail || 'System'}}</div>
                  <div class="text-xs text-slate-500">{{l.tenantName || 'Global Platform'}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex gap-2 items-center">
                    <app-status-badge [status]="l.actionName"></app-status-badge>
                    <span class="text-slate-400 text-xs">{{l.serviceName}}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-slate-300">{{l.entityName}}</div>
                  <div class="text-xs text-slate-500 font-mono">{{l.entityId}}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Login Audit -->
      <div *ngIf="activeTab() === 'logins'" class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="text-sm text-slate-400">Showing recent login activities</div>
          <button (click)="loadLogins()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">Timestamp</th>
                <th class="px-6 py-4 font-medium">User</th>
                <th class="px-6 py-4 font-medium">IP & Device</th>
                <th class="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              <tr *ngIf="loading()">
                <td colspan="4" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                </td>
              </tr>
              <tr *ngIf="!loading() && logins().length === 0">
                <td colspan="4" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No login logs available.</p>
                </td>
              </tr>
              <tr *ngFor="let l of logins()" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="text-slate-300 font-medium">{{l.date | date:'shortDate'}}</div>
                  <div class="text-xs text-slate-500">{{l.date | date:'mediumTime'}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-white">{{l.userEmail}}</div>
                  <div class="text-xs text-slate-500">{{l.tenantName || 'Platform User'}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-slate-300">{{l.ipAddress || 'Unknown IP'}}</div>
                  <div class="text-xs text-slate-500 truncate max-w-xs" [title]="l.deviceInfo">{{l.deviceInfo || 'Unknown Device'}}</div>
                </td>
                <td class="px-6 py-4">
                  <app-status-badge [status]="l.status"></app-status-badge>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AuditLogs implements OnInit {
    api = inject(ApiService);
    toast = inject(ToastService);

    activeTab = signal<'global' | 'logins'>('global');
    loading = signal(false);
    logs = signal<any[]>([]);
    logins = signal<any[]>([]);

    ngOnInit() {
        this.loadGlobal();
    }

    setTab(tab: 'global' | 'logins') {
        this.activeTab.set(tab);
        if (tab === 'global' && this.logs().length === 0) this.loadGlobal();
        if (tab === 'logins' && this.logins().length === 0) this.loadLogins();
    }

    loadGlobal() {
        this.loading.set(true);
        this.api.get<any[]>('/api/platform/audit/global').subscribe({
            next: (res) => {
                this.logs.set(res.data || []);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }

    loadLogins() {
        this.loading.set(true);
        this.api.get<any[]>('/api/platform/audit/logins').subscribe({
            next: (res) => {
                this.logins.set(res.data || []);
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }
}
