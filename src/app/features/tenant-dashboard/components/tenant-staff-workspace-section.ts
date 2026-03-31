import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-staff-workspace-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section id="staff-workspace" class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 class="text-xl font-bold text-slate-950">Staff workspace</h2>
          <p class="mt-1 text-sm text-slate-500">Create and manage guides and travelers inside your tenant.</p>
        </div>
        <div class="inline-flex rounded-2xl bg-slate-100 p-1">
          <button (click)="store.activeStaffTab.set('guides')" class="rounded-2xl px-4 py-2 text-sm font-semibold transition" [ngClass]="store.activeStaffTab() === 'guides' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'">Guides ({{ store.guides().length }})</button>
          <button (click)="store.activeStaffTab.set('travelers')" class="rounded-2xl px-4 py-2 text-sm font-semibold transition" [ngClass]="store.activeStaffTab() === 'travelers' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'">Travelers ({{ store.travelers().length }})</button>
        </div>
      </div>

      <div class="mt-6 grid gap-5 lg:grid-cols-2">
        <form [formGroup]="store.guideForm" (ngSubmit)="store.createStaff('guide')" class="rounded-3xl border border-blue-100 bg-blue-50/70 p-5">
          <h3 class="text-base font-bold text-slate-950">Create guide</h3>
          <div class="mt-4 space-y-3">
            <input formControlName="email" type="email" placeholder="guide@agency.com" class="w-full rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100">
            <input formControlName="phone" type="text" placeholder="+919400300166" class="w-full rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100">
            <input formControlName="password" type="password" placeholder="Guide@123" class="w-full rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100">
          </div>
          <button type="submit" [disabled]="store.guideForm.invalid || store.creatingGuide()" class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60">
            <span *ngIf="store.creatingGuide()" class="material-symbols-rounded animate-spin text-base">progress_activity</span>
            Create guide
          </button>
        </form>

        <form [formGroup]="store.travelerForm" (ngSubmit)="store.createStaff('traveler')" class="rounded-3xl border border-cyan-100 bg-cyan-50/70 p-5">
          <h3 class="text-base font-bold text-slate-950">Create traveler</h3>
          <div class="mt-4 space-y-3">
            <input formControlName="email" type="email" placeholder="traveler@gmail.com" class="w-full rounded-2xl border border-cyan-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100">
            <input formControlName="phone" type="text" placeholder="+919400300166" class="w-full rounded-2xl border border-cyan-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100">
            <input formControlName="password" type="password" placeholder="Traveler@123" class="w-full rounded-2xl border border-cyan-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100">
          </div>
          <button type="submit" [disabled]="store.travelerForm.invalid || store.creatingTraveler()" class="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-60">
            <span *ngIf="store.creatingTraveler()" class="material-symbols-rounded animate-spin text-base">progress_activity</span>
            Create traveler
          </button>
        </form>
      </div>

      <div class="mt-6 overflow-hidden rounded-3xl border border-slate-200">
        <div class="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div>
            <h3 class="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">{{ store.activeStaffTab() === 'guides' ? 'Guides' : 'Travelers' }} directory</h3>
            <p class="mt-1 text-sm text-slate-500">Manage active status, contact details, and staff records.</p>
          </div>
          <button (click)="store.loadStaff()" class="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700">Reload</button>
        </div>
        <div class="overflow-x-auto bg-white">
          <table class="min-w-full text-left text-sm">
            <thead class="bg-white text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th class="px-5 py-4 font-semibold">Profile</th>
                <th class="px-5 py-4 font-semibold">Status</th>
                <th class="px-5 py-4 font-semibold">Created</th>
                <th class="px-5 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngIf="store.staffLoading()"><td colspan="4" class="px-5 py-12 text-center text-slate-500">Loading staff members...</td></tr>
              <tr *ngIf="!store.staffLoading() && store.activeStaffList().length === 0"><td colspan="4" class="px-5 py-12 text-center text-slate-500">No {{ store.activeStaffTab() }} found yet.</td></tr>
              <tr *ngFor="let member of store.activeStaffList()" class="hover:bg-slate-50">
                <td class="px-5 py-4"><div class="font-semibold text-slate-900">{{ member.email }}</div><div class="mt-1 text-xs text-slate-500">{{ member.phone || 'No phone' }} • {{ member.roleName }}</div></td>
                <td class="px-5 py-4"><span class="rounded-full px-3 py-1 text-xs font-semibold" [ngClass]="member.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'">{{ member.isActive ? 'Active' : 'Inactive' }}</span></td>
                <td class="px-5 py-4 text-slate-600">{{ member.createdOn | date:'mediumDate' }}</td>
                <td class="px-5 py-4"><div class="flex justify-end gap-2">
                  <button (click)="store.viewStaff(member)" class="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-blue-200 hover:text-blue-700"><span class="material-symbols-rounded text-base">visibility</span></button>
                  <button (click)="store.toggleStaff(member)" class="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-emerald-200 hover:text-emerald-700"><span class="material-symbols-rounded text-base">toggle_on</span></button>
                  <button (click)="store.deleteStaff(member)" class="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600 hover:border-red-200 hover:text-red-700"><span class="material-symbols-rounded text-base">delete</span></button>
                </div></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div *ngIf="store.selectedStaff()" class="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" (click)="store.closeStaffModal()"></div>
        <div class="relative max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
          <div class="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
            <h2 class="text-xl font-bold text-slate-950">Staff details</h2>
            <button (click)="store.closeStaffModal()" class="rounded-2xl p-2 text-slate-500 hover:bg-white hover:text-slate-900"><span class="material-symbols-rounded">close</span></button>
          </div>
          <div class="max-h-[calc(92vh-88px)] overflow-y-auto p-6">
            <div *ngIf="store.staffDetailLoading()" class="py-12 text-center text-slate-500">Loading staff detail...</div>
            <div *ngIf="!store.staffDetailLoading() && store.selectedStaff()" class="space-y-6">
              <div class="grid gap-4 sm:grid-cols-2">
                <div class="rounded-3xl border border-slate-200 bg-slate-50 p-4"><p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Email</p><p class="mt-2 text-sm font-semibold text-slate-900">{{ store.selectedStaff()?.email }}</p></div>
                <div class="rounded-3xl border border-slate-200 bg-slate-50 p-4"><p class="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Role</p><p class="mt-2 text-sm font-semibold text-slate-900">{{ store.selectedStaff()?.roleName }}</p></div>
              </div>
              <form [formGroup]="store.updateStaffForm" (ngSubmit)="store.updateStaff()" class="rounded-3xl border border-blue-100 bg-blue-50/60 p-5">
                <h3 class="text-base font-bold text-slate-950">Update phone number</h3>
                <div class="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input formControlName="phone" type="text" placeholder="+919400300999" class="flex-1 rounded-2xl border border-blue-100 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100">
                  <button type="submit" [disabled]="store.updateStaffForm.invalid || store.updatingStaff()" class="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">Save update</button>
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
