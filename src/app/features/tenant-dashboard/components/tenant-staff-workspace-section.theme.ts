import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-staff-workspace-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="staff-workspace" class="tenant-card p-6 lg:p-7">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 class="text-xl font-bold tenant-title">Staff workspace</h2>
          <p class="mt-1 text-sm tenant-muted">Create and manage guides and travelers inside your tenant.</p>
        </div>

        <div class="inline-flex rounded-full border tenant-surface-divider bg-[var(--tenant-surface-strong)] p-1">
          <button
            (click)="store.activeStaffTab.set('guides')"
            class="rounded-full px-4 py-2 text-sm font-semibold transition-all"
            [ngClass]="store.activeStaffTab() === 'guides' ? 'tenant-chip-accent shadow-sm' : 'tenant-chip'"
          >
            Guides ({{ store.guides().length }})
          </button>
          <button
            (click)="store.activeStaffTab.set('travelers')"
            class="rounded-full px-4 py-2 text-sm font-semibold transition-all"
            [ngClass]="store.activeStaffTab() === 'travelers' ? 'tenant-chip-accent shadow-sm' : 'tenant-chip'"
          >
            Travelers ({{ store.travelers().length }})
          </button>
        </div>
      </div>

      <div class="mt-6 grid gap-5 lg:grid-cols-2">
        <form [formGroup]="store.guideForm" (ngSubmit)="store.createStaff('guide')" class="tenant-card-soft p-5">
          <h3 class="text-base font-bold tenant-title">Create guide</h3>
          <div class="mt-4 space-y-3">
            <input formControlName="email" type="email" placeholder="guide@agency.com" class="tenant-input px-4 py-3 text-sm">
            <input formControlName="phone" type="text" placeholder="+919400300166" class="tenant-input px-4 py-3 text-sm">
            <input formControlName="password" type="password" placeholder="Guide@123" class="tenant-input px-4 py-3 text-sm">
          </div>
          <button type="submit" [disabled]="store.guideForm.invalid || store.creatingGuide()" class="tenant-primary-button mt-5 w-full px-4 py-3 text-sm font-semibold">
            <span *ngIf="store.creatingGuide()" class="material-symbols-rounded animate-spin text-base">progress_activity</span>
            Create guide
          </button>
        </form>

        <form [formGroup]="store.travelerForm" (ngSubmit)="store.createStaff('traveler')" class="tenant-card-soft p-5">
          <h3 class="text-base font-bold tenant-title">Create traveler</h3>
          <div class="mt-4 space-y-3">
            <input formControlName="email" type="email" placeholder="traveler@gmail.com" class="tenant-input px-4 py-3 text-sm">
            <input formControlName="phone" type="text" placeholder="+919400300166" class="tenant-input px-4 py-3 text-sm">
            <input formControlName="password" type="password" placeholder="Traveler@123" class="tenant-input px-4 py-3 text-sm">
          </div>
          <button type="submit" [disabled]="store.travelerForm.invalid || store.creatingTraveler()" class="tenant-primary-button mt-5 w-full px-4 py-3 text-sm font-semibold">
            <span *ngIf="store.creatingTraveler()" class="material-symbols-rounded animate-spin text-base">progress_activity</span>
            Create traveler
          </button>
        </form>
      </div>

      <div class="mt-6 overflow-hidden rounded-[24px] border tenant-surface-divider bg-[var(--tenant-surface-strong)]">
        <div class="flex flex-col gap-4 border-b tenant-surface-divider bg-[var(--tenant-bg-soft)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 class="text-sm font-bold uppercase tracking-[0.2em] tenant-muted">
              {{ store.activeStaffTab() === 'guides' ? 'Guides' : 'Travelers' }} directory
            </h3>
            <p class="mt-1 text-sm tenant-muted">Manage active status, contact details, and staff records.</p>
          </div>
          <button (click)="store.loadStaff()" class="tenant-secondary-button px-3 py-2 text-sm font-semibold">
            <span class="material-symbols-rounded text-[18px]">refresh</span>
            Reload
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full text-left text-sm">
            <thead class="bg-[var(--tenant-bg-soft)] text-xs uppercase tracking-[0.2em] tenant-muted">
              <tr>
                <th class="px-5 py-4 font-semibold">Profile</th>
                <th class="px-5 py-4 font-semibold">Status</th>
                <th class="px-5 py-4 font-semibold">Created</th>
                <th class="px-5 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngIf="store.staffLoading()">
                <td colspan="4" class="px-5 py-12 text-center tenant-muted">Loading staff members...</td>
              </tr>
              <tr *ngIf="!store.staffLoading() && store.activeStaffList().length === 0">
                <td colspan="4" class="px-5 py-12 text-center tenant-muted">No {{ store.activeStaffTab() }} found yet.</td>
              </tr>
              <tr *ngFor="let member of store.activeStaffList()" class="transition hover:bg-[var(--tenant-bg-soft)]">
                <td class="px-5 py-4">
                  <div class="font-semibold tenant-title">{{ member.email }}</div>
                  <div class="mt-1 text-xs tenant-muted">{{ member.phone || 'No phone' }} | {{ member.roleName }}</div>
                </td>
                <td class="px-5 py-4">
                  <span class="rounded-full px-3 py-1 text-xs font-semibold" [ngClass]="member.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'">
                    {{ member.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="px-5 py-4 tenant-muted">{{ member.createdOn | date:'mediumDate' }}</td>
                <td class="px-5 py-4">
                  <div class="flex justify-end gap-2">
                    <button (click)="store.viewStaff(member)" class="tenant-secondary-button p-2 text-slate-600">
                      <span class="material-symbols-rounded text-base">visibility</span>
                    </button>
                    <button (click)="store.toggleStaff(member)" class="tenant-secondary-button p-2 text-slate-600">
                      <span class="material-symbols-rounded text-base">toggle_on</span>
                    </button>
                    <button (click)="store.deleteStaff(member)" class="tenant-secondary-button p-2 text-slate-600">
                      <span class="material-symbols-rounded text-base">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div *ngIf="store.selectedStaff()" class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-950/40 backdrop-blur-sm" (click)="store.closeStaffModal()"></div>
        <div class="relative max-h-[92vh] w-full max-w-2xl overflow-hidden tenant-card">
          <div class="flex items-center justify-between border-b tenant-surface-divider bg-[var(--tenant-bg-soft)] px-6 py-4">
            <h2 class="text-xl font-bold tenant-title">Staff details</h2>
            <button (click)="store.closeStaffModal()" class="tenant-secondary-button h-10 w-10">
              <span class="material-symbols-rounded">close</span>
            </button>
          </div>

          <div class="max-h-[calc(92vh-88px)] overflow-y-auto p-6">
            <div *ngIf="store.staffDetailLoading()" class="py-12 text-center tenant-muted">Loading staff detail...</div>
            <div *ngIf="!store.staffDetailLoading() && store.selectedStaff()" class="space-y-6">
              <div class="grid gap-4 sm:grid-cols-2">
                <div class="tenant-card-soft p-4">
                  <p class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Email</p>
                  <p class="mt-2 text-sm font-semibold tenant-title">{{ store.selectedStaff()?.email }}</p>
                </div>
                <div class="tenant-card-soft p-4">
                  <p class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Role</p>
                  <p class="mt-2 text-sm font-semibold tenant-title">{{ store.selectedStaff()?.roleName }}</p>
                </div>
              </div>

              <form [formGroup]="store.updateStaffForm" (ngSubmit)="store.updateStaff()" class="tenant-card-soft p-5">
                <h3 class="text-base font-bold tenant-title">Update phone number</h3>
                <div class="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input formControlName="phone" type="text" placeholder="+919400300999" class="tenant-input flex-1 px-4 py-3 text-sm">
                  <button type="submit" [disabled]="store.updateStaffForm.invalid || store.updatingStaff()" class="tenant-primary-button px-5 py-3 text-sm font-semibold">
                    Save update
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class TenantStaffWorkspaceSection {
  store = inject(TenantDashboardStore);
}
