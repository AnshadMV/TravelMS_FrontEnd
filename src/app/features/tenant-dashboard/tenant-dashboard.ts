import { AfterViewInit, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TenantDashboardStore } from './tenant-dashboard.store';
import { TenantOverviewSection } from './components/tenant-overview-section';
import { TenantStaffWorkspaceSection } from './components/tenant-staff-workspace-section';
import { TenantVerificationCenterSection } from './components/tenant-verification-center-section';
import { TenantPermissionSummarySection } from './components/tenant-permission-summary-section';

@Component({
  selector: 'app-tenant-dashboard',
  standalone: true,
  imports: [CommonModule, TenantOverviewSection, TenantStaffWorkspaceSection, TenantVerificationCenterSection, TenantPermissionSummarySection],
  template: `
    <div class="mx-auto max-w-7xl space-y-8 text-slate-900">
      <section class="relative overflow-hidden rounded-[32px] border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-sky-100 px-8 py-8 shadow-[0_24px_80px_rgba(37,99,235,0.12)]">
        <div class="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-blue-200/50 blur-3xl"></div>
        <div class="absolute bottom-0 right-20 h-24 w-24 rounded-full bg-cyan-200/40 blur-2xl"></div>

        <div class="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div class="max-w-2xl space-y-4">
            <div class="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/85 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">
              <span class="material-symbols-rounded text-sm">apartment</span>
              Tenant Control Center
            </div>
            <div>
              <h1 class="text-4xl font-black tracking-tight text-slate-950">{{ store.profile()?.tenantName || 'Tenant' }} Dashboard</h1>
              <p class="mt-3 max-w-2xl text-base leading-7 text-slate-600">
                A focused home for tenant admins and tenant users. Each sidebar item now maps to a real dashboard component, with active highlighting that follows your scroll position.
              </p>
            </div>
            <div class="flex flex-wrap gap-3 text-sm">
              <div class="inline-flex items-center gap-2 rounded-2xl border border-white bg-white/90 px-4 py-2 font-medium text-slate-700 shadow-sm">
                <span class="material-symbols-rounded text-blue-600">badge</span>
                {{ store.primaryRole() }}
              </div>
              <div class="inline-flex items-center gap-2 rounded-2xl border border-white bg-white/90 px-4 py-2 font-medium text-slate-700 shadow-sm">
                <span class="material-symbols-rounded text-blue-600">domain</span>
                {{ store.profile()?.code || store.currentUser()?.tenantCode || 'Tenant code unavailable' }}
              </div>
            </div>
          </div>

          <div class="grid w-full max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div *ngFor="let stat of store.heroStats" class="rounded-3xl border border-white/70 bg-white/90 p-5 shadow-lg shadow-blue-100/70 backdrop-blur">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="text-sm font-semibold text-slate-500">{{ stat.label }}</p>
                  <p class="mt-3 text-2xl font-black text-slate-950">{{ stat.value() }}</p>
                  <p class="mt-2 text-sm leading-6 text-slate-500">{{ stat.caption }}</p>
                </div>
                <div class="flex h-12 w-12 items-center justify-center rounded-2xl" [ngClass]="stat.iconBg">
                  <span class="material-symbols-rounded text-xl" [ngClass]="stat.iconColor">{{ stat.icon }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div class="space-y-6">
          <app-tenant-overview-section></app-tenant-overview-section>
          <app-tenant-staff-workspace-section></app-tenant-staff-workspace-section>
        </div>

        <div class="space-y-6">
          <app-tenant-verification-center-section></app-tenant-verification-center-section>
          <app-tenant-permission-summary-section></app-tenant-permission-summary-section>

          <section class="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 class="text-xl font-bold text-slate-950">Staff performance snapshot</h2>
            <div class="mt-5 space-y-4">
              <div *ngFor="let metric of store.staffMetrics" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <div class="flex items-center justify-between gap-3">
                  <div>
                    <p class="text-sm font-semibold text-slate-500">{{ metric.label }}</p>
                    <p class="mt-1 text-2xl font-black text-slate-950">{{ metric.value() }}</p>
                  </div>
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl" [ngClass]="metric.iconBg">
                    <span class="material-symbols-rounded text-xl" [ngClass]="metric.iconColor">{{ metric.icon }}</span>
                  </div>
                </div>
                <p class="mt-2 text-sm text-slate-500">{{ metric.caption }}</p>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  `
})
export class TenantDashboard implements OnInit, AfterViewInit, OnDestroy {
  store = inject(TenantDashboardStore);
  private observer?: IntersectionObserver;
  private readonly sectionIds = ['tenant-overview', 'staff-workspace', 'verification-center', 'permission-summary'];

  ngOnInit() {
    this.store.init();
  }

  ngAfterViewInit() {
    setTimeout(() => this.setupScrollSpy(), 0);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

  private setupScrollSpy() {
    this.observer?.disconnect();
    const root = document.querySelector('main');
    const sections = this.sectionIds
      .map(id => document.getElementById(id))
      .filter((section): section is HTMLElement => !!section);

    this.observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(entry => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target?.id) {
          this.store.setActiveSection(visible.target.id);
        }
      },
      {
        root: root instanceof HTMLElement ? root : null,
        rootMargin: '-15% 0px -55% 0px',
        threshold: [0.15, 0.35, 0.6]
      }
    );

    sections.forEach(section => this.observer?.observe(section));
  }
}
