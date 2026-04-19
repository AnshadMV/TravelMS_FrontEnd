import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import { StaffDetail } from '../../store/features/tenant-dashboard/models';
import {
  selectAllStaff,
  selectStaffDetailsMap,
  selectStaffLoading
} from '../../store/features/tenant-dashboard/selectors';
import { formatDate, formatRelativeDate, maskEmail, toInitials } from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-staff-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-6 p-4">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Guides & Staff</div>
          <h1 class="mt-2 text-3xl font-extrabold tracking-tight tenant-title">Staff workspace</h1>
          <p class="mt-2 max-w-3xl text-sm tenant-muted">
            Manage both guide and traveler staff accounts, review activity, and keep contact information current from one premium workspace.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <label class="relative min-w-[16rem]">
            <span class="material-symbols-rounded pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base tenant-muted">search</span>
            <input class="tenant-input h-11 pl-11 pr-4 text-sm"
                   type="search"
                   [value]="search()"
                   (input)="search.set(($any($event.target).value || '').trim())"
                   placeholder="Search name, email, role" />
          </label>
          <select class="tenant-input h-11 px-4 text-sm" [value]="roleFilter()" (change)="roleFilter.set($any($event.target).value)">
            <option value="all">All roles</option>
            <option value="guide">Guides</option>
            <option value="traveler">Travelers</option>
          </select>
          <button type="button" class="tenant-primary-button px-5 py-3 text-sm font-semibold" (click)="openCreateDialog('guide')">
            <span class="material-symbols-rounded text-base">person_add</span>
            Add Guide
          </button>
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="openCreateDialog('traveler')">
            <span class="material-symbols-rounded text-base">add</span>
            Add Traveler Login
          </button>
        </div>
      </div>

      <div class="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_24rem]">
        <article class="tenant-card p-5">
          <div class="flex items-center justify-between gap-3 pb-4">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Staff Directory</div>
              <h2 class="mt-2 text-xl font-extrabold tenant-title">Synced staff accounts</h2>
            </div>
            <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ filteredStaff().length }}</span>
          </div>

          <div class="space-y-3">
            <button type="button"
                    *ngFor="let member of filteredStaff()"
                    class="flex w-full items-center gap-4 rounded-[1.5rem] border border-[var(--tenant-border)] bg-white/78 px-4 py-4 text-left transition hover:-translate-y-[1px] hover:shadow-md"
                    (click)="selectStaff(member.userId)">
              <div class="flex h-14 w-14 items-center justify-center rounded-[1.2rem] bg-[var(--tenant-accent-soft)] text-sm font-bold text-[var(--tenant-accent-strong)]">
                {{ initials(member.roleName, member.email) }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-3">
                  <div class="text-lg font-bold tenant-title">{{ displayName(member) }}</div>
                  <span class="tenant-chip px-3 py-1.5 text-[0.7rem] font-semibold">{{ member.roleName }}</span>
                </div>
                <div class="mt-1 text-sm tenant-muted">{{ member.email }}</div>
                <div class="mt-1 text-sm tenant-muted">{{ member.phone }}</div>
              </div>
              <div class="text-right">
                <div class="text-sm font-semibold" [ngClass]="member.isActive ? 'text-emerald-600' : 'text-slate-400'">
                  {{ member.isActive ? 'Active' : 'Inactive' }}
                </div>
                <div class="mt-1 text-xs tenant-muted">{{ formatRelativeDate(member.createdOn) }}</div>
              </div>
            </button>
          </div>
        </article>

        <article class="tenant-card overflow-hidden">
          <div class="tenant-profile-banner"></div>
          <div class="px-6 pb-6">
            <div class="-mt-10 flex items-start justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="flex h-20 w-20 items-center justify-center rounded-[1.6rem] border border-white/70 bg-white text-2xl font-extrabold text-[var(--tenant-accent-strong)] shadow-lg">
                  {{ initials(selectedStaff()?.roleName, selectedStaff()?.email) }}
                </div>
                <div class="pt-10">
                  <div class="text-2xl font-extrabold tenant-title">{{ displayName(selectedStaff()) }}</div>
                  <div class="mt-1 text-sm tenant-muted">{{ selectedStaff()?.roleName || 'Select a staff member' }}</div>
                </div>
              </div>
              <div class="pt-10 flex gap-2">
                <button type="button" class="tenant-secondary-button h-11 w-11 rounded-[1rem] p-0" (click)="openEditDialog()">
                  <span class="material-symbols-rounded text-base">edit</span>
                </button>
                <button type="button" class="tenant-primary-button h-11 w-11 rounded-[1rem] p-0" (click)="toggleSelectedStaff()">
                  <span class="material-symbols-rounded text-base">sync</span>
                </button>
              </div>
            </div>

            <div *ngIf="selectedStaff(); else emptySelection" class="mt-6 space-y-5">
              <div class="grid gap-3 sm:grid-cols-2">
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Contact</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ selectedStaff()?.phone }}</div>
                  <div class="mt-1 text-xs tenant-muted">{{ maskEmail(selectedStaff()?.email) }}</div>
                </div>
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Status</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ selectedStaff()?.isActive ? 'Active' : 'Inactive' }}</div>
                  <div class="mt-1 text-xs tenant-muted">{{ selectedStaff()?.isBlocked ? 'Blocked' : 'Not blocked' }}</div>
                </div>
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Created</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(selectedStaff()?.createdOn) }}</div>
                  <div class="mt-1 text-xs tenant-muted">Added to tenant staff directory</div>
                </div>
                <div class="tenant-card-soft rounded-[1.4rem] p-4">
                  <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Last login</div>
                  <div class="mt-2 text-sm font-semibold tenant-title">{{ formatDate(selectedStaff()?.lastLoginAt) }}</div>
                  <div class="mt-1 text-xs tenant-muted">Latest activity from the staff detail API</div>
                </div>
              </div>

              <div class="tenant-card-soft rounded-[1.4rem] p-4">
                <div class="text-xs uppercase tracking-[0.2em] tenant-muted">Profile timeline</div>
                <div class="mt-4 space-y-4">
                  <div class="flex items-start gap-3">
                    <span class="tenant-icon-badge h-10 w-10 text-base"><span class="material-symbols-rounded">schedule</span></span>
                    <div>
                      <div class="text-sm font-semibold tenant-title">Created on {{ formatDate(selectedStaff()?.createdOn) }}</div>
                      <div class="mt-1 text-xs tenant-muted">Account registered under the tenant workspace.</div>
                    </div>
                  </div>
                  <div class="flex items-start gap-3">
                    <span class="tenant-icon-badge h-10 w-10 text-base"><span class="material-symbols-rounded">history</span></span>
                    <div>
                      <div class="text-sm font-semibold tenant-title">Updated on {{ formatDate(selectedStaff()?.modifiedOn) }}</div>
                      <div class="mt-1 text-xs tenant-muted">Latest change returned by staff detail endpoint.</div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="grid gap-3">
                <button type="button" class="tenant-primary-button px-4 py-3 text-sm font-semibold" (click)="openEditDialog()">Update phone</button>
                <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold" (click)="toggleSelectedStaff()">Toggle active</button>
                <button type="button" class="tenant-secondary-button px-4 py-3 text-sm font-semibold text-rose-600" (click)="showDeleteDialog.set(true)">Delete staff member</button>
              </div>
            </div>

            <ng-template #emptySelection>
              <div class="mt-10 rounded-[1.5rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
                Staff details will appear here after the first selection.
              </div>
            </ng-template>
          </div>
        </article>
      </div>
    </section>

    <app-common-dialog
      [visible]="showCreateDialog()"
      [title]="createMode() === 'guide' ? 'Create guide account' : 'Create traveler account'"
      subtitle="The same form shape is sent to the guide or traveler staff create API."
      eyebrow="Staff Create"
      maxWidth="2xl"
      headerVariant="light"
      (closed)="showCreateDialog.set(false)">
      <form [formGroup]="createForm" (ngSubmit)="submitCreate()" class="grid gap-5 p-6">
        <label class="tenant-form-field">
          <span>Email</span>
          <input class="tenant-input h-12 px-4" type="email" formControlName="email" />
        </label>
        <label class="tenant-form-field">
          <span>Phone</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="phone" />
        </label>
        <label class="tenant-form-field">
          <span>Password</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="password" />
        </label>
        <div class="flex justify-end gap-3">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showCreateDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="createForm.invalid">
            {{ createMode() === 'guide' ? 'Create guide' : 'Create traveler login' }}
          </button>
        </div>
      </form>
    </app-common-dialog>

    <app-common-dialog
      [visible]="showEditDialog()"
      title="Update Staff Phone"
      subtitle="Phone updates are sent with the tenant staff patch endpoint."
      eyebrow="Staff Update"
      maxWidth="xl"
      headerVariant="light"
      (closed)="showEditDialog.set(false)">
      <form [formGroup]="editForm" (ngSubmit)="submitEdit()" class="space-y-4 p-6">
        <label class="tenant-form-field">
          <span>Phone</span>
          <input class="tenant-input h-12 px-4" type="text" formControlName="phone" />
        </label>
        <div class="flex justify-end gap-3">
          <button type="button" class="tenant-secondary-button px-5 py-3 text-sm font-semibold" (click)="showEditDialog.set(false)">Cancel</button>
          <button type="submit" class="tenant-primary-button px-5 py-3 text-sm font-semibold" [disabled]="editForm.invalid">Save phone</button>
        </div>
      </form>
    </app-common-dialog>

    <app-confirm-dialog
      [visible]="showDeleteDialog()"
      title="Delete staff member?"
      message="This action removes the selected staff account from the tenant workspace."
      confirmLabel="Delete"
      variant="danger"
      (cancelled)="showDeleteDialog.set(false)"
      (confirmed)="deleteSelectedStaff()"></app-confirm-dialog>
  `
})
export class TenantStaffPage {
  private readonly store = inject(Store);
  private readonly fb = inject(FormBuilder);

  readonly staff = this.store.selectSignal(selectAllStaff);
  readonly details = this.store.selectSignal(selectStaffDetailsMap);
  readonly loading = this.store.selectSignal(selectStaffLoading);

  readonly search = signal('');
  readonly roleFilter = signal<'all' | 'guide' | 'traveler'>('all');
  readonly selectedStaffId = signal<string | null>(null);
  readonly showCreateDialog = signal(false);
  readonly showEditDialog = signal(false);
  readonly showDeleteDialog = signal(false);
  readonly createMode = signal<'guide' | 'traveler'>('guide');

  readonly filteredStaff = computed(() => {
    const query = this.search().toLowerCase();
    const filter = this.roleFilter();
    return this.staff().filter(member => {
      const matchesQuery = !query
        || member.email.toLowerCase().includes(query)
        || member.roleName.toLowerCase().includes(query)
        || member.phone.toLowerCase().includes(query);
      const role = member.roleName.toLowerCase();
      const matchesRole = filter === 'all' || role.includes(filter);
      return matchesQuery && matchesRole;
    });
  });

  readonly selectedStaff = computed<StaffDetail | null>(() => {
    const selectedId = this.selectedStaffId();
    if (!selectedId) {
      return null;
    }

    const detail = this.details()[selectedId];
    if (detail) {
      return detail;
    }

    const summary = this.staff().find(item => item.userId === selectedId);
    if (!summary) {
      return null;
    }

    return {
      ...summary,
      lastLoginAt: null,
      modifiedOn: null
    };
  });

  readonly createForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    password: ['', Validators.required]
  });

  readonly editForm = this.fb.group({
    phone: ['', Validators.required]
  });

  constructor() {
    this.refresh();

    effect(() => {
      const staff = this.filteredStaff();
      const selectedId = this.selectedStaffId();
      if (!staff.length) {
        this.selectedStaffId.set(null);
        return;
      }

      const nextId = staff.some(item => item.userId === selectedId) ? selectedId : staff[0].userId;
      if (!nextId) {
        return;
      }

      if (nextId !== selectedId) {
        this.selectedStaffId.set(nextId);
      }

      this.store.dispatch(TenantDashboardActions.loadStaffDetail({ userId: nextId }));
    });
  }

  refresh(): void {
    this.store.dispatch(TenantDashboardActions.loadGuides({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadStaffTravelers({ force: true }));
  }

  selectStaff(userId: string): void {
    this.selectedStaffId.set(userId);
    this.store.dispatch(TenantDashboardActions.loadStaffDetail({ userId }));
  }

  openCreateDialog(mode: 'guide' | 'traveler'): void {
    this.createMode.set(mode);
    this.createForm.reset({
      email: '',
      phone: '',
      password: ''
    });
    this.showCreateDialog.set(true);
  }

  submitCreate(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const payload = {
      email: this.createForm.getRawValue().email || '',
      phone: this.createForm.getRawValue().phone || '',
      password: this.createForm.getRawValue().password || ''
    };

    if (this.createMode() === 'guide') {
      this.store.dispatch(TenantDashboardActions.createGuide({ payload }));
    } else {
      this.store.dispatch(TenantDashboardActions.createStaffTraveler({ payload }));
    }

    this.showCreateDialog.set(false);
  }

  openEditDialog(): void {
    const selected = this.selectedStaff();
    if (!selected) {
      return;
    }

    this.editForm.reset({ phone: selected.phone });
    this.showEditDialog.set(true);
  }

  submitEdit(): void {
    const selectedId = this.selectedStaffId();
    if (!selectedId || this.editForm.invalid) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.updateStaff({
      payload: {
        userId: selectedId,
        phone: this.editForm.getRawValue().phone || ''
      }
    }));
    this.showEditDialog.set(false);
  }

  toggleSelectedStaff(): void {
    const selectedId = this.selectedStaffId();
    if (!selectedId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.toggleStaffActive({ userId: selectedId }));
  }

  deleteSelectedStaff(): void {
    const selectedId = this.selectedStaffId();
    if (!selectedId) {
      return;
    }

    this.store.dispatch(TenantDashboardActions.deleteStaff({ userId: selectedId }));
    this.showDeleteDialog.set(false);
  }

  displayName(member: StaffDetail | { email: string } | null | undefined): string {
    if (!member?.email) {
      return 'Staff member';
    }

    return member.email.split('@')[0]
      .split(/[._-]+/)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  initials(roleName: string | null | undefined, email: string | null | undefined): string {
    return toInitials(roleName || email || 'staff');
  }

  protected readonly formatDate = formatDate;
  protected readonly formatRelativeDate = formatRelativeDate;
  protected readonly maskEmail = maskEmail;
}
