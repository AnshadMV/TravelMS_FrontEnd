import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { StatusBadge } from '../../shared/components/common/status-badge';
import { ToastService } from '../../shared/services/toast.service';
import { PermissionsActions } from '../../store/features/permissions/actions';
import { selectAllPermissions, selectPermissionsLoading, selectPermissionsMutationLoading } from '../../store/features/permissions/selectors';
import { CreatePermissionPayload, Permission, UpdatePermissionPayload } from '../../store/features/permissions/state';

const HTTP_METHOD_OPTIONS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadge, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-black tracking-tight">Permissions</h1>
          <p class="text-slate-400 mt-1">Manage global system permissions</p>
        </div>
        <button
          (click)="openCreatePermissionDialog()"
          class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <span class="material-symbols-rounded">key</span> Create Permission
        </button>
      </div>

      <div class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search permissions..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-500">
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
                  <div class="font-medium text-black tracking-wide"><span class="px-2 py-1 bg-navy-800 rounded font-mono text-xs">{{p.code}}</span></div>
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
                    <button
                      (click)="openEditPermissionDialog(p)"
                      [disabled]="mutationLoading()"
                      class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed">
                      <span class="material-symbols-rounded text-sm">edit</span>
                    </button>
                    <button
                      (click)="togglePermission(p)"
                      [disabled]="mutationLoading()"
                      class="w-8 h-8 rounded-lg bg-navy-800 text-amber-400 hover:bg-amber-500 hover:text-white transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed">
                      <span class="material-symbols-rounded text-sm">{{ p.isActive ? 'toggle_on' : 'toggle_off' }}</span>
                    </button>
                    <button
                      (click)="openDeletePermissionDialog(p)"
                      [disabled]="mutationLoading()"
                      class="w-8 h-8 rounded-lg bg-navy-800 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed">
                      <span class="material-symbols-rounded text-sm">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <app-common-dialog
        [visible]="showCreatePermissionDialog()"
        title="Create Permission"
        eyebrow="Permission Registry"
        subtitle="Register a new platform permission and bind it to a controller action."
        maxWidth="3xl"
        headerVariant="light"
        (closed)="closeCreatePermissionDialog()">
        <form [formGroup]="createPermissionForm" (ngSubmit)="submitCreatePermission()" class="flex flex-col">
          <div class="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Permission Code <span class="text-red-500">*</span></label>
              <input
                type="text"
                formControlName="code"
                placeholder="Platform.Permissions.Create"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                formControlName="description"
                rows="3"
                placeholder="Describe what this permission unlocks."
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900"></textarea>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Controller Name <span class="text-red-500">*</span></label>
              <input
                type="text"
                formControlName="controllerName"
                placeholder="PermissionsController"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Action Name <span class="text-red-500">*</span></label>
              <input
                type="text"
                formControlName="actionName"
                placeholder="Create"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">HTTP Method <span class="text-red-500">*</span></label>
              <select
                formControlName="httpMethod"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
                <option *ngFor="let method of httpMethodOptions" [value]="method">{{ method }}</option>
              </select>
            </div>
          </div>
          <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button
              type="button"
              (click)="closeCreatePermissionDialog()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="mutationLoading() || createPermissionForm.invalid"
              class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              <span *ngIf="mutationLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
              {{ mutationLoading() ? 'Creating...' : 'Create Permission' }}
            </button>
          </div>
        </form>
      </app-common-dialog>

      <app-common-dialog
        [visible]="showEditPermissionDialog()"
        title="Edit Permission"
        eyebrow="Permission Registry"
        subtitle="Update the controller mapping and metadata for this permission."
        maxWidth="3xl"
        headerVariant="light"
        (closed)="closeEditPermissionDialog()">
        <form [formGroup]="editPermissionForm" (ngSubmit)="submitEditPermission()" class="flex flex-col">
          <div class="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Permission Code</label>
              <input
                type="text"
                [value]="editingPermission()?.code || ''"
                disabled
                class="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-500">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                formControlName="description"
                rows="3"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900"></textarea>
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Controller Name <span class="text-red-500">*</span></label>
              <input
                type="text"
                formControlName="controllerName"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Action Name <span class="text-red-500">*</span></label>
              <input
                type="text"
                formControlName="actionName"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">HTTP Method <span class="text-red-500">*</span></label>
              <select
                formControlName="httpMethod"
                class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
                <option *ngFor="let method of httpMethodOptions" [value]="method">{{ method }}</option>
              </select>
            </div>
          </div>
          <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button
              type="button"
              (click)="closeEditPermissionDialog()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="mutationLoading() || editPermissionForm.invalid"
              class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              <span *ngIf="mutationLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
              {{ mutationLoading() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </app-common-dialog>

      <app-confirm-dialog
        [visible]="showDeletePermissionDialog()"
        title="Delete Permission"
        [message]="deleteDialogMessage()"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        (confirmed)="confirmDeletePermission()"
        (cancelled)="closeDeletePermissionDialog()">
      </app-confirm-dialog>
    </div>
  `
})
export class Permissions implements OnInit {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly httpMethodOptions = HTTP_METHOD_OPTIONS;
  readonly loading = this.store.selectSignal(selectPermissionsLoading);
  readonly mutationLoading = this.store.selectSignal(selectPermissionsMutationLoading);
  readonly perms = this.store.selectSignal(selectAllPermissions);
  readonly showCreatePermissionDialog = signal(false);
  readonly showEditPermissionDialog = signal(false);
  readonly showDeletePermissionDialog = signal(false);
  readonly editingPermission = signal<Permission | null>(null);
  readonly pendingDeletePermission = signal<Permission | null>(null);
  readonly deleteDialogMessage = computed(() => {
    const permission = this.pendingDeletePermission();
    if (!permission) {
      return 'Are you sure you want to delete this permission? This action cannot be undone.';
    }

    return `Are you sure you want to delete "${permission.code}"? This action cannot be undone.`;
  });

  readonly createPermissionForm = this.fb.group({
    code: ['', Validators.required],
    description: [''],
    controllerName: ['', Validators.required],
    actionName: ['', Validators.required],
    httpMethod: ['GET', Validators.required]
  });

  readonly editPermissionForm = this.fb.group({
    description: [''],
    controllerName: ['', Validators.required],
    actionName: ['', Validators.required],
    httpMethod: ['GET', Validators.required]
  });

  ngOnInit() {
    this.loadPermissions();
  }

  loadPermissions() {
    this.store.dispatch(PermissionsActions.loadPermissions({ force: true }));
  }

  openCreatePermissionDialog() {
    this.createPermissionForm.reset({
      code: '',
      description: '',
      controllerName: '',
      actionName: '',
      httpMethod: 'GET'
    });
    this.showCreatePermissionDialog.set(true);
  }

  closeCreatePermissionDialog() {
    this.showCreatePermissionDialog.set(false);
  }

  submitCreatePermission() {
    if (this.createPermissionForm.invalid) {
      this.createPermissionForm.markAllAsTouched();
      this.toast.error('Validation Error', 'Please fill all required permission fields.');
      return;
    }

    this.store.dispatch(PermissionsActions.createPermission({ payload: this.buildCreatePayload() }));
    this.closeCreatePermissionDialog();
  }

  openEditPermissionDialog(permission: Permission) {
    this.editingPermission.set(permission);
    this.editPermissionForm.reset({
      description: permission.description || '',
      controllerName: permission.controllerName || '',
      actionName: permission.actionName || '',
      httpMethod: permission.httpMethod || 'GET'
    });
    this.showEditPermissionDialog.set(true);
  }

  closeEditPermissionDialog() {
    this.showEditPermissionDialog.set(false);
    this.editingPermission.set(null);
  }

  submitEditPermission() {
    const permission = this.editingPermission();
    if (!permission) {
      return;
    }

    if (this.editPermissionForm.invalid) {
      this.editPermissionForm.markAllAsTouched();
      this.toast.error('Validation Error', 'Please fill all required permission fields.');
      return;
    }

    this.store.dispatch(
      PermissionsActions.updatePermission({
        permissionId: permission.id,
        payload: this.buildUpdatePayload()
      })
    );
    this.closeEditPermissionDialog();
  }

  togglePermission(permission: Permission) {
    this.store.dispatch(PermissionsActions.togglePermission({ permissionId: permission.id, code: permission.code }));
  }

  openDeletePermissionDialog(permission: Permission) {
    this.pendingDeletePermission.set(permission);
    this.showDeletePermissionDialog.set(true);
  }

  closeDeletePermissionDialog() {
    this.showDeletePermissionDialog.set(false);
    this.pendingDeletePermission.set(null);
  }

  confirmDeletePermission() {
    const permission = this.pendingDeletePermission();
    if (!permission) {
      return;
    }

    this.store.dispatch(PermissionsActions.deletePermission({ permissionId: permission.id }));
    this.closeDeletePermissionDialog();
  }

  private buildCreatePayload(): CreatePermissionPayload {
    const formValue = this.createPermissionForm.getRawValue();

    return {
      code: this.normalizeText(formValue.code),
      description: this.normalizeText(formValue.description),
      controllerName: this.normalizeText(formValue.controllerName),
      actionName: this.normalizeText(formValue.actionName),
      httpMethod: this.normalizeMethod(formValue.httpMethod)
    };
  }

  private buildUpdatePayload(): UpdatePermissionPayload {
    const formValue = this.editPermissionForm.getRawValue();

    return {
      description: this.normalizeText(formValue.description),
      controllerName: this.normalizeText(formValue.controllerName),
      actionName: this.normalizeText(formValue.actionName),
      httpMethod: this.normalizeMethod(formValue.httpMethod)
    };
  }

  private normalizeText(value: string | null | undefined): string {
    return (value || '').trim();
  }

  private normalizeMethod(value: string | null | undefined): string {
    return this.normalizeText(value).toUpperCase();
  }
}
