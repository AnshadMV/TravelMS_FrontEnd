import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpParams } from '@angular/common/http';
import { ApiService } from '../../core/services/api.service';
import { getApiErrorMessage } from '../../core/utils/api-error.utils';
import { ToastService } from '../../shared/services/toast.service';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';

@Component({
  selector: 'app-default-permissions',
  standalone: true,
  imports: [CommonModule, FormsModule, CommonDialog, ConfirmDialog],
  template: `
    <div class="space-y-6 md:space-y-8 p-2 md:p-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Default Role Permissions</h1>
          <p class="text-slate-500 mt-1.5 text-sm">Configure default access policies for newly registered tenants</p>
        </div>
      </div>

      <div class="bg-blue-50 border border-blue-100 text-blue-800 p-4 md:p-5 rounded-2xl flex items-start gap-4 shadow-sm">
        <div class="bg-blue-100/80 p-2 rounded-xl flex-shrink-0 mt-0.5">
          <span class="material-symbols-rounded text-blue-600 block">info</span>
        </div>
        <div>
          <h3 class="font-semibold text-sm text-blue-900">Important Notice</h3>
          <p class="text-sm text-blue-800/80 mt-1 leading-relaxed max-w-4xl">Changes made here only affect newly registered tenants. Existing tenants will not have their auto-created roles modified. Use "Global Assign" in Tenant Roles pages to affect existing tenants.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div *ngFor="let role of roles()" class="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col max-h-[70vh]">
          <div class="p-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <div class="flex items-center gap-3.5">
              <div class="h-10 w-10 rounded-2xl bg-white text-blue-600 flex items-center justify-center border border-slate-200/60 shadow-sm">
                <span class="material-symbols-rounded text-[20px]">
                  {{ role.name === 'TenantAdmin' ? 'admin_panel_settings' : (role.name === 'Guide' ? 'local_library' : 'person') }}
                </span>
              </div>
              <h2 class="text-lg font-bold text-slate-800 tracking-tight">{{role.name}}</h2>
            </div>
            <button
              (click)="openAddDialog(role.name)"
              class="bg-white hover:bg-blue-50 text-blue-600 h-8 w-8 rounded-xl border border-slate-200 hover:border-blue-200 transition-colors focus:ring-2 focus:ring-blue-100 outline-none shadow-sm flex items-center justify-center group">
              <span class="material-symbols-rounded text-[18px] group-hover:scale-110 transition-transform">add</span>
            </button>
          </div>
          
          <div class="flex-1 overflow-y-auto p-5 space-y-3 relative bg-slate-50/30 min-h-[250px]">
            <div *ngIf="loading()" class="absolute inset-0 bg-white/70 backdrop-blur-[2px] z-10 flex items-center justify-center">
               <span class="material-symbols-rounded animate-spin text-3xl text-blue-500">sync</span>
            </div>
            
            <div *ngIf="!loading() && role.permissions.length === 0" class="text-center py-14 flex flex-col items-center justify-center h-full">
               <div class="h-16 w-16 rounded-3xl bg-slate-100/80 flex items-center justify-center mb-4 border border-slate-200/50">
                  <span class="material-symbols-rounded text-3xl text-slate-400">lock_open</span>
               </div>
               <p class="text-[15px] font-semibold text-slate-700">No permissions assigned</p>
               <p class="text-sm text-slate-500 mt-1 max-w-[200px]">Users with this role will have no default access</p>
            </div>
            
            <div *ngFor="let p of role.permissions" class="flex flex-col p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-blue-300 hover:shadow-[0_4px_16px_-4px_rgba(59,130,246,0.15)] transition-all duration-300 group relative overflow-hidden gap-2">
              <div class="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-400 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              
              <div class="flex justify-between items-start w-full pr-1 pl-1">
                <div class="flex items-center gap-2 flex-1 min-w-0 flex-wrap">
                  <span *ngIf="p.httpMethod" 
                        class="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide"
                        [ngClass]="{
                          'bg-green-100 text-green-700': p.httpMethod === 'GET',
                          'bg-blue-100 text-blue-700': p.httpMethod === 'POST',
                          'bg-amber-100 text-amber-700': p.httpMethod === 'PUT',
                          'bg-red-100 text-red-700': p.httpMethod === 'DELETE',
                          'bg-slate-100 text-slate-700': p.httpMethod && p.httpMethod !== 'GET' && p.httpMethod !== 'POST' && p.httpMethod !== 'PUT' && p.httpMethod !== 'DELETE'
                        }">
                    {{p.httpMethod}}
                  </span>
                  <div class="font-bold text-[13.5px] text-slate-800 truncate" [title]="p.code">{{p.code}}</div>
                  
                  <div class="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium"
                       [ngClass]="p.isActive !== false ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'">
                    <span class="w-1.5 h-1.5 rounded-full" [ngClass]="p.isActive !== false ? 'bg-emerald-500' : 'bg-rose-500'"></span>
                    {{p.isActive !== false ? 'Active' : 'Inactive'}}
                  </div>
                </div>
                
                <button (click)="openRemoveDialog(role.name, p)" class="text-slate-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 p-1.5 -mt-1 -mr-1 rounded-xl flex-shrink-0 outline-none">
                  <span class="material-symbols-rounded text-[18px]">delete</span>
                </button>
              </div>
              
              <div class="pl-1 space-y-2">
                <p class="text-xs text-slate-600 truncate" *ngIf="p.description" [title]="p.description">{{p.description}}</p>
                
                <div class="text-[11px] text-slate-500 font-mono truncate bg-slate-50 inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-slate-100 max-w-full">
                  <span class="material-symbols-rounded text-[13px] text-slate-400">api</span>
                  <span class="truncate">{{p.controllerName}}{{p.actionName ? '.' + p.actionName + '()' : ''}}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <app-common-dialog
      [visible]="showAddDialog()"
      title="Add Default Permissions"
      subtitle="Select one or more permissions to assign by default to new users in this role."
      eyebrow="Default Permissions"
      maxWidth="3xl"
      headerVariant="light"
      (closed)="closeAddDialog()">
      <div class="p-5 md:p-6 space-y-5">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <p class="text-sm text-slate-500">Role</p>
            <h3 class="text-lg font-bold text-slate-900">{{ activeRoleName() }}</h3>
          </div>
          <div class="w-full md:w-80">
            <input
              [ngModel]="permissionSearch()"
              (ngModelChange)="permissionSearch.set($event)"
              type="text"
              placeholder="Search permissions..."
              class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:ring-4 focus:ring-blue-50">
          </div>
        </div>

        <div class="rounded-3xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div *ngIf="permissionsLoading()" class="px-6 py-12 text-center text-slate-500">
            <span class="material-symbols-rounded animate-spin text-3xl text-blue-500">sync</span>
            <p class="mt-3 text-sm">Loading permissions...</p>
          </div>

          <div *ngIf="!permissionsLoading() && availablePermissions().length === 0" class="px-6 py-12 text-center text-slate-500">
            <span class="material-symbols-rounded text-4xl text-slate-300">task_alt</span>
            <p class="mt-3 font-semibold text-slate-700">Everything is already assigned</p>
            <p class="mt-1 text-sm">There are no more permissions available for this role.</p>
          </div>

          <div *ngIf="!permissionsLoading() && availablePermissions().length > 0 && filteredAvailablePermissions().length === 0" class="px-6 py-12 text-center text-slate-500">
            <span class="material-symbols-rounded text-4xl text-slate-300">search_off</span>
            <p class="mt-3 font-semibold text-slate-700">No matching permissions</p>
            <p class="mt-1 text-sm">Try a different search term.</p>
          </div>

          <div *ngIf="!permissionsLoading() && filteredAvailablePermissions().length > 0" class="max-h-[26rem] overflow-y-auto divide-y divide-slate-200">
            <label *ngFor="let permission of filteredAvailablePermissions()" class="flex items-start gap-4 px-5 py-4 bg-white hover:bg-blue-50/40 transition cursor-pointer">
              <input
                type="checkbox"
                class="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                [checked]="isPermissionSelected(permission.id)"
                (change)="togglePermissionSelection(permission.id, $any($event.target).checked)">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span *ngIf="permission.httpMethod"
                        class="px-2 py-0.5 rounded text-[10px] font-bold tracking-wide"
                        [ngClass]="{
                          'bg-green-100 text-green-700': permission.httpMethod === 'GET',
                          'bg-blue-100 text-blue-700': permission.httpMethod === 'POST',
                          'bg-amber-100 text-amber-700': permission.httpMethod === 'PUT',
                          'bg-red-100 text-red-700': permission.httpMethod === 'DELETE',
                          'bg-slate-100 text-slate-700': permission.httpMethod && permission.httpMethod !== 'GET' && permission.httpMethod !== 'POST' && permission.httpMethod !== 'PUT' && permission.httpMethod !== 'DELETE'
                        }">
                    {{ permission.httpMethod }}
                  </span>
                  <span class="font-semibold text-slate-900 break-all">{{ permission.code }}</span>
                  <span class="text-xs text-slate-500">{{ permission.controllerName }}{{ permission.actionName ? '.' + permission.actionName + '()' : '' }}</span>
                </div>
                <p *ngIf="permission.description" class="mt-1 text-sm text-slate-500">{{ permission.description }}</p>
              </div>
            </label>
          </div>
        </div>

        <div class="flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <p class="text-sm text-slate-500">{{ selectedPermissionIds().length }} permission(s) selected</p>
          <div class="flex gap-3">
            <button
              type="button"
              (click)="closeAddDialog()"
              class="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button
              type="button"
              (click)="submitAddPermissions()"
              [disabled]="submitting() || selectedPermissionIds().length === 0"
              class="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl hover:bg-blue-500 transition-colors disabled:cursor-not-allowed disabled:opacity-50">
              {{ submitting() ? 'Saving...' : 'Add Permissions' }}
            </button>
          </div>
        </div>
      </div>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showRemoveDialog()"
      title="Remove Default Permission?"
      [message]="removeDialogMessage()"
      confirmLabel="Remove"
      cancelLabel="Cancel"
      variant="danger"
      (confirmed)="confirmRemovePermission()"
      (cancelled)="closeRemoveDialog()">
    </app-confirm-dialog>
  `
})
export class DefaultPermissions implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);

  loading = signal(false);
  permissionsLoading = signal(false);
  submitting = signal(false);
  showAddDialog = signal(false);
  showRemoveDialog = signal(false);
  activeRoleName = signal('');
  allPermissions = signal<any[]>([]);
  selectedPermissionIds = signal<string[]>([]);
  permissionToRemove = signal<{ roleName: string; permission: any } | null>(null);
  permissionSearch = signal('');
  roles = signal([
    { name: 'TenantAdmin', permissions: [] as any[] },
    { name: 'Guide', permissions: [] as any[] },
    { name: 'Traveler', permissions: [] as any[] }
  ]);
  availablePermissions = computed(() => {
    const role = this.roles().find((item) => item.name === this.activeRoleName());
    const assignedIds = new Set(
      (role?.permissions || [])
        .map((permission: any) => this.getPermissionId(permission))
        .filter(Boolean)
    );
    return this.allPermissions().filter((permission: any) => !assignedIds.has(permission.id));
  });
  filteredAvailablePermissions = computed(() => {
    const search = this.permissionSearch().trim().toLowerCase();
    const permissions = this.availablePermissions();

    if (!search) {
      return permissions;
    }

    return permissions.filter((permission: any) =>
      [permission.code, permission.description, permission.controllerName, permission.actionName, permission.httpMethod]
        .filter(Boolean)
        .some((value: string) => value.toLowerCase().includes(search))
    );
  });
  removeDialogMessage = computed(() => {
    const pending = this.permissionToRemove();
    if (!pending) {
      return 'This action cannot be undone.';
    }

    return `Remove ${pending.permission.code} from the ${pending.roleName} default role permissions?`;
  });

  ngOnInit() {
    this.loadDefaults();
  }

  loadDefaults() {
    this.loading.set(true);
    const params = new HttpParams().set('_ts', Date.now().toString());
    this.api.get<any[]>('/api/platform/default-permissions/getAll', params).subscribe({
      next: (res) => {
        const data = res.data || [];
        const nextRoles = this.roles().map((r) => {
          const match = data.find((d: any) => d.roleName === r.name);
          return {
            ...r,
            permissions: match ? match.permissions : []
          };
        });
        this.roles.set(nextRoles);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Error loading default permissions');
        this.loading.set(false);
      }
    });
  }

  loadAllPermissions() {
    if (this.allPermissions().length > 0 || this.permissionsLoading()) {
      return;
    }

    this.permissionsLoading.set(true);
    this.api.get<any[]>('/api/platform/permissions/getAll').subscribe({
      next: (res) => {
        this.allPermissions.set(res.data || []);
        this.permissionsLoading.set(false);
      },
      error: () => {
        this.toast.error('Error', 'Failed to load permissions');
        this.permissionsLoading.set(false);
      }
    });
  }

  openAddDialog(roleName: string) {
    this.activeRoleName.set(roleName);
    this.selectedPermissionIds.set([]);
    this.permissionSearch.set('');
    this.showAddDialog.set(true);
    this.loadAllPermissions();
  }

  closeAddDialog() {
    this.showAddDialog.set(false);
    this.selectedPermissionIds.set([]);
    this.permissionSearch.set('');
  }

  isPermissionSelected(permissionId: string) {
    return this.selectedPermissionIds().includes(permissionId);
  }

  togglePermissionSelection(permissionId: string, checked: boolean) {
    this.selectedPermissionIds.update((ids) => {
      if (checked) {
        return ids.includes(permissionId) ? ids : [...ids, permissionId];
      }

      return ids.filter((id) => id !== permissionId);
    });
  }

  submitAddPermissions() {
    if (!this.activeRoleName() || this.selectedPermissionIds().length === 0) {
      return;
    }

    this.submitting.set(true);
    this.api.post('/api/platform/default-permissions/Add', {
      roleName: this.activeRoleName(),
      permissionIds: this.selectedPermissionIds()
    }).subscribe({
      next: () => {
        this.toast.success('Success', `Permissions added to ${this.activeRoleName()}`);
        this.submitting.set(false);
        this.closeAddDialog();
        this.loadDefaults();
      },
      error: () => {
        this.toast.error('Error', 'Failed to add permissions');
        this.submitting.set(false);
      }
    });
  }

  openRemoveDialog(roleName: string, permission: any) {
    this.permissionToRemove.set({ roleName, permission });
    this.showRemoveDialog.set(true);
  }

  closeRemoveDialog() {
    this.showRemoveDialog.set(false);
    this.permissionToRemove.set(null);
  }

  confirmRemovePermission() {
    const pending = this.permissionToRemove();
    if (!pending) {
      return;
    }

    const permissionId = this.getPermissionId(pending.permission);
    if (!permissionId) {
      this.toast.error('Error', 'Unable to determine which permission to remove');
      return;
    }

    this.api.delete('/api/platform/default-permissions/remove', {
      body: {
        roleName: pending.roleName,
        permissionIds: [permissionId]
      }
    }).subscribe({
      next: (res) => {
        this.removePermissionLocally(pending.roleName, permissionId);
        this.toast.success('Success', res.message || `Permission removed from ${pending.roleName}`);
        this.closeRemoveDialog();
        this.loadDefaults();
      },
      error: (error) => this.toast.error('Error', getApiErrorMessage(error, 'Failed to remove'))
    });
  }

  private getPermissionId(permission: any) {
    return permission?.permissionId || permission?.permission?.id || permission?.id || null;
  }

  private removePermissionLocally(roleName: string, permissionId: string) {
    this.roles.update((roles) =>
      roles.map((role) =>
        role.name === roleName
          ? {
              ...role,
              permissions: role.permissions.filter((permission: any) => this.getPermissionId(permission) !== permissionId)
            }
          : role
      )
    );
  }
}
