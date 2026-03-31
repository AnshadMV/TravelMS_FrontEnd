import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-permission-summary-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section id="permission-summary" class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
      <h2 class="text-xl font-bold text-slate-950">Permission summary</h2>
      <p class="mt-1 text-sm text-slate-500">Permissions from the authenticated tenant role.</p>
      <div class="mt-5 flex flex-wrap gap-2">
        <span *ngFor="let permission of store.permissions()" class="rounded-full border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
          {{ permission }}
        </span>
      </div>
    </section>
  `
})
export class TenantPermissionSummarySection {
  store = inject(TenantDashboardStore);
}
