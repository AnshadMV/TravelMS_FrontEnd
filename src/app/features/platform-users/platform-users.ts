import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { StatusBadge } from '../../shared/components/common/status-badge';
import { ToastService } from '../../shared/services/toast.service';
import { UsersActions } from '../../store/features/users/actions';
import { selectAllUsers, selectUsersLoading, selectUsersMutationLoading } from '../../store/features/users/selectors';

@Component({
  selector: 'app-platform-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadge, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-black tracking-tight">Platform Users</h1>
          <p class="text-slate-400 mt-1">Manage global platform admins and support</p>
        </div>
        <button (click)="openCreateUserDialog()" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <span class="material-symbols-rounded">person_add</span> Create User
        </button>
      </div>

      <div class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search users..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-500">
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
              <tr>
                <td *ngIf="loading()" colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading users...</p>
                </td>
              </tr>
              <tr *ngIf="!loading() && users().length === 0">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No platform users found.</p>
                </td>
              </tr>
              <tr *ngFor="let u of users()" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-navy-800 flex items-center justify-center text-blue-400 font-bold shadow-inner">
                      {{ (u.email?.charAt(0) || 'U') | uppercase }}
                    </div>
                    <div>
                      <div class="font-medium text-black">{{u.email}}</div>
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
                    <app-status-badge *ngIf="u.isBlocked" status="Suspended"></app-status-badge>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-xs text-slate-400"><span class="text-slate-500">Created:</span> {{u.createdDate | date:'shortDate'}}</div>
                  <div class="text-xs text-slate-500 mt-1"><span class="text-slate-400">Last login:</span> {{ u.lastLoginDate ? (u.lastLoginDate | date:'shortDate') : 'Never' }}</div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button (click)="openViewUserDialog(u)" class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">visibility</button>
                    <button (click)="openEditUserDialog(u)" class="w-8 h-8 rounded-lg bg-navy-800 text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">edit</button>
                    <button *ngIf="!isPlatformSuperAdmin(u)" (click)="toggleActive(u)" class="w-8 h-8 rounded-lg bg-navy-800 text-amber-400 hover:bg-amber-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">toggle_on</button>
                    <button *ngIf="!isPlatformSuperAdmin(u)" (click)="deleteUser(u.userId)" class="w-8 h-8 rounded-lg bg-navy-800 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <app-common-dialog
        [visible]="showCreateUserDialog()"
        title="Create Platform User"
        eyebrow="User Access"
        subtitle="Create a new platform user account with role-based access."
        maxWidth="2xl"
        headerVariant="light"
        (closed)="closeCreateUserDialog()">
        <form [formGroup]="createUserForm" (ngSubmit)="submitCreateUser()" class="flex flex-col">
          <div class="grid grid-cols-1 gap-5 p-6">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Email <span class="text-red-500">*</span></label>
              <input type="email" formControlName="email" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Password <span class="text-red-500">*</span></label>
              <input type="password" formControlName="password" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Role <span class="text-red-500">*</span></label>
              <select formControlName="roleName" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
                <option value="PlatformSupport">PlatformSupport</option>
                <option value="MarketplaceManager">MarketplaceManager</option>
                <option value="PlatformSuperAdmin">PlatformSuperAdmin</option>
              </select>
            </div>
          </div>
          <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button type="button" (click)="closeCreateUserDialog()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" [disabled]="mutationLoading() || createUserForm.invalid" class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              <span *ngIf="mutationLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
              {{ mutationLoading() ? 'Creating...' : 'Create User' }}
            </button>
          </div>
        </form>
      </app-common-dialog>

      <app-common-dialog
        [visible]="showEditUserDialog()"
        title="Edit Platform User"
        eyebrow="User Access"
        subtitle="Update contact information for the selected platform user."
        maxWidth="2xl"
        headerVariant="light"
        (closed)="closeEditUserDialog()">
        <form [formGroup]="editUserForm" (ngSubmit)="submitEditUser()" class="flex flex-col">
          <div class="grid grid-cols-1 gap-5 p-6">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Email</label>
              <input type="text" [value]="editingUser()?.email || ''" disabled class="w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-500">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
              <input type="text" formControlName="phone" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
          </div>
          <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button type="button" (click)="closeEditUserDialog()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Cancel</button>
            <button type="submit" [disabled]="mutationLoading() || editUserForm.invalid" class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              <span *ngIf="mutationLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
              {{ mutationLoading() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </app-common-dialog>

      <app-common-dialog
        [visible]="!!selectedUser()"
        [title]="selectedUser()?.email || 'Platform User'"
        eyebrow="User Details"
        subtitle="Expanded profile view for the selected platform user."
        maxWidth="2xl"
        (closed)="closeViewUserDialog()">
        <div *ngIf="selectedUser()" class="p-6 space-y-4 text-sm text-slate-700">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div class="text-xs uppercase tracking-[0.18em] text-slate-500 font-bold">Identity</div>
              <div class="mt-3 space-y-2">
                <div><span class="text-slate-500">User ID:</span> <span class="font-mono text-xs">{{ selectedUser()?.userId }}</span></div>
                <div><span class="text-slate-500">Email:</span> {{ selectedUser()?.email }}</div>
                <div><span class="text-slate-500">Phone:</span> {{ selectedUser()?.phone || 'Not provided' }}</div>
                <div><span class="text-slate-500">Role:</span> {{ selectedUser()?.roleName }}</div>
              </div>
            </div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div class="text-xs uppercase tracking-[0.18em] text-slate-500 font-bold">Status</div>
              <div class="mt-3 space-y-2">
                <div><span class="text-slate-500">Active:</span> {{ selectedUser()?.isActive ? 'Yes' : 'No' }}</div>
                <div><span class="text-slate-500">Blocked:</span> {{ selectedUser()?.isBlocked ? 'Yes' : 'No' }}</div>
                <div><span class="text-slate-500">Created On:</span> {{ selectedUser()?.createdDate | date:'medium' }}</div>
                <div><span class="text-slate-500">Last Login:</span> {{ selectedUser()?.lastLoginDate ? (selectedUser()?.lastLoginDate | date:'medium') : 'Never' }}</div>
              </div>
            </div>
          </div>
        </div>
      </app-common-dialog>

      <app-confirm-dialog
        [visible]="showDeleteDialog()"
        title="Delete User"
        message="Are you sure you want to delete this platform user? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        (confirmed)="confirmDeleteUser()"
        (cancelled)="closeDeleteDialog()">
      </app-confirm-dialog>
    </div>
  `
})
export class PlatformUsers implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  loading = this.store.selectSignal(selectUsersLoading);
  mutationLoading = this.store.selectSignal(selectUsersMutationLoading);
  users = this.store.selectSignal(selectAllUsers);
  selectedUser = signal<any>(null);
  editingUser = signal<any>(null);
  showCreateUserDialog = signal(false);
  showEditUserDialog = signal(false);
  showDeleteDialog = signal(false);
  pendingDeleteId = signal<string | null>(null);

  createUserForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    roleName: ['PlatformSupport', Validators.required]
  });

  editUserForm = this.fb.group({
    phone: ['']
  });

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.store.dispatch(UsersActions.loadUsers({ force: true }));
  }

  openViewUserDialog(user: any) {
    this.selectedUser.set(user);
  }

  closeViewUserDialog() {
    this.selectedUser.set(null);
  }

  openCreateUserDialog() {
    this.createUserForm.reset({
      email: '',
      password: '',
      roleName: 'PlatformSupport'
    });
    this.showCreateUserDialog.set(true);
  }

  closeCreateUserDialog() {
    this.showCreateUserDialog.set(false);
  }

  submitCreateUser() {
    if (this.createUserForm.invalid) {
      this.createUserForm.markAllAsTouched();
      this.toast.error('Validation Error', 'Please fill all required user fields.');
      return;
    }

    this.store.dispatch(UsersActions.createUser({ payload: this.createUserForm.getRawValue() as { email: string; password: string; roleName: string } }));
    this.closeCreateUserDialog();
  }

  openEditUserDialog(user: any) {
    this.editingUser.set(user);
    this.editUserForm.reset({
      phone: user?.phone || ''
    });
    this.showEditUserDialog.set(true);
  }

  closeEditUserDialog() {
    this.showEditUserDialog.set(false);
    this.editingUser.set(null);
  }

  submitEditUser() {
    const user = this.editingUser();
    if (!user) {
      return;
    }

    this.store.dispatch(UsersActions.updateUser({
      userId: user.userId,
      payload: {
        phone: this.editUserForm.getRawValue().phone || ''
      }
    }));
    this.closeEditUserDialog();
  }

  isPlatformSuperAdmin(user: any): boolean {
    return (user?.roleName || '').toLowerCase() === 'platformsuperadmin';
  }

  toggleActive(user: any) {
    this.store.dispatch(UsersActions.toggleUserActive({ userId: user.userId, email: user.email }));
  }

  deleteUser(id: string) {
    this.pendingDeleteId.set(id);
    this.showDeleteDialog.set(true);
  }

  closeDeleteDialog() {
    this.showDeleteDialog.set(false);
    this.pendingDeleteId.set(null);
  }

  confirmDeleteUser() {
    const userId = this.pendingDeleteId();
    if (!userId) {
      return;
    }

    this.store.dispatch(UsersActions.deleteUser({ userId }));
    this.closeDeleteDialog();
  }
}
