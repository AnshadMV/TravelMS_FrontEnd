import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantStaffWorkspaceSection } from './components/tenant-staff-workspace-section.theme';

@Component({
  selector: 'app-tenant-staff-page',
  standalone: true,
  imports: [CommonModule, RouterLink, TenantStaffWorkspaceSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6 text-[var(--tenant-text)]">
      <section class="tenant-card p-6 sm:p-8">
        <div class="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div class="max-w-3xl">
            <span class="tenant-chip-accent px-4 py-1 text-[11px] font-bold uppercase tracking-[0.3em]">
              Staff workspace
            </span>
            <h1 class="mt-4 text-3xl font-black tracking-tight tenant-title sm:text-4xl">
              Create and manage staff
            </h1>
            <p class="mt-4 max-w-2xl text-base leading-7 tenant-muted">
              The underlying create, update, toggle, and delete flows stay exactly the same. This page just gives the workspace a calmer, more premium frame.
            </p>

            <div class="mt-6 flex flex-wrap gap-3">
              <a routerLink="/tenant-dashboard" class="tenant-chip px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]">arrow_back</span>
                Back to dashboard
              </a>
              <button (click)="store.loadStaff()" class="tenant-secondary-button px-4 py-3 text-sm font-semibold">
                <span class="material-symbols-rounded text-[18px]" [class.animate-spin]="store.staffLoading()">refresh</span>
                Reload staff
              </button>
            </div>
          </div>

          <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
            <article *ngFor="let stat of workspaceStats()" class="tenant-card-soft p-5">
              <p class="text-sm font-semibold tenant-muted">{{ stat.label }}</p>
              <p class="mt-3 text-2xl font-black tenant-title">{{ stat.value }}</p>
              <p class="mt-2 text-sm leading-6 tenant-muted">{{ stat.caption }}</p>
            </article>
          </div>
        </div>
      </section>

      <app-tenant-staff-workspace-section></app-tenant-staff-workspace-section>
    </div>
  `
})
export class TenantStaffPage {
  store = inject(TenantDashboardStore);

  readonly workspaceStats = computed(() => [
    { label: 'Guides', value: `${this.store.guideCount()}`, caption: 'Active guide accounts in this tenant.' },
    { label: 'Travelers', value: `${this.store.travelerCount()}`, caption: 'Traveler accounts managed in the workspace.' },
    { label: 'Active staff', value: `${this.store.activeStaffCount()}`, caption: 'Combined active staff across both rosters.' }
  ]);
}
