import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantStaffWorkspaceSection } from './components/tenant-staff-workspace-section';

@Component({
  selector: 'app-tenant-staff-page',
  standalone: true,
  imports: [CommonModule, TenantStaffWorkspaceSection],
  template: `
    <div class="mx-auto max-w-7xl space-y-8 text-slate-900">
      <section class="rounded-[32px] border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-sky-100 px-8 py-8 shadow-[0_24px_80px_rgba(37,99,235,0.12)]">
        <h1 class="text-4xl font-black tracking-tight text-slate-950">Staff Workspace</h1>
        <p class="mt-3 max-w-2xl text-base leading-7 text-slate-600">Create guides and travelers, review staff records, and manage staff activity from a dedicated workspace page.</p>
      </section>
      <app-tenant-staff-workspace-section></app-tenant-staff-workspace-section>
    </div>
  `
})
export class TenantStaffPage implements OnInit {
  store = inject(TenantDashboardStore);

  ngOnInit() {
    this.store.init();
  }
}
