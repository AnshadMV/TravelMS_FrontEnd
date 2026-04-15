import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TenantDashboardStore } from '../tenant-dashboard.store';

@Component({
  selector: 'app-tenant-permission-summary-section',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="permission-summary" class="tenant-card p-6 lg:p-7">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-xl font-bold tenant-title">Permission summary</h2>
          <p class="mt-1 text-sm tenant-muted">Permissions from the authenticated tenant role.</p>
        </div>
        <span class="tenant-chip px-3 py-1 text-xs font-semibold">
          {{ store.permissions().length }} permissions
        </span>
      </div>

      <div class="mt-5 flex flex-wrap gap-2">
        <span *ngFor="let permission of store.permissions()" class="tenant-chip px-3 py-2 text-xs font-semibold">
          {{ permission }}
        </span>
      </div>
    </section>
  `
})
export class TenantPermissionSummarySection {
  store = inject(TenantDashboardStore);
}
