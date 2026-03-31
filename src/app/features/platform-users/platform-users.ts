import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { StatusBadge } from '../../shared/components/common/status-badge';

@Component({
  selector: 'app-platform-users',
  standalone: true,
  imports: [CommonModule, StatusBadge],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Platform Users</h1>
          <p class="text-slate-400 mt-1">Manage global platform admins and support</p>
        </div>
        <button class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <span class="material-symbols-rounded">person_add</span> Create User
        </button>
      </div>

      <div class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search users..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-200">
          </div>
          <button (click)="loadUsers()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">User Profile</th>
                <th class="px-6 py-4 font-medium">Role</th>
                <th class="px-6 py-4 font-medium">Status</th>
                <th class="px-6 py-4 font-medium">Activity</th>
                <th class="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              @if (loading()) {
              <tr>
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading users...</p>
                </td>
              </tr>
              }
              @if (!loading() && users().length === 0) {
              <tr>
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No platform users found.</p>
                </td>
              </tr>
              }
              @for (u of users(); track u.id) {<tr class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-navy-800 flex items-center justify-center text-blue-400 font-bold shadow-inner">
                      {{ (u.email?.charAt(0) || 'U') | uppercase }}
                    </div>
                    <div>
                      <div class="font-medium text-white">{{u.email}}</div>
                      <div class="text-xs text-slate-500 mt-0.5">{{u.phone || 'No phone'}}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="px-2.5 py-1 text-xs font-semibold tracking-wide rounded-md bg-indigo-500/10 text-indigo-400">
                    {{u.roleName || 'System Admin'}}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div class="flex gap-2 text-xs font-medium">
                    <app-status-badge [status]="u.isActive ? 'Active' : 'Inactive'"></app-status-badge>
                    @if (u.isBlocked) {
                      <app-status-badge status="Suspended"></app-status-badge>
                    }
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-xs text-slate-400"><span class="text-slate-500">Created:</span> {{u.createdDate | date:'shortDate'}}</div>
                  <div class="text-xs text-slate-500 mt-1"><span class="text-slate-400">Last login:</span> {{ u.lastLoginDate ? (u.lastLoginDate | date:'shortDate') : 'Never' }}</div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">visibility</button>
                    <button (click)="toggleActive(u)" class="w-8 h-8 rounded-lg bg-navy-800 text-amber-400 hover:bg-amber-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">toggle_on</button>
                    <button (click)="deleteUser(u.id)" class="w-8 h-8 rounded-lg bg-navy-800 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">delete</button>
                  </div>
                </td>
              </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class PlatformUsers implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);

  loading = signal(false);
  users = signal<any[]>([]);

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.api.get<any[]>('/api/platform/users/getAll').subscribe({
      next: (res) => {
        this.users.set(res.data || []);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error loading users');
        this.loading.set(false);
      }
    });
  }

  toggleActive(user: any) {
    this.api.put(`/api/platform/users/${user.id}/toggle-active`, {}).subscribe({
      next: () => {
        this.toast.success('Success', `Toggled user ${user.email}`);
        this.loadUsers();
      },
      error: () => this.toast.error('Error', 'Failed to toggle')
    });
  }

  deleteUser(id: string) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.api.delete(`/api/platform/users/${id}/delete`).subscribe({
        next: () => {
          this.toast.success('Success', 'User deleted');
          this.loadUsers();
        },
        error: () => this.toast.error('Error', 'Failed to delete')
      });
    }
  }
}
