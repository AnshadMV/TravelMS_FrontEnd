import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAuthUser } from '../../store/features/auth/selectors';
import { TenantDashboardActions } from '../../store/features/tenant-dashboard/actions';
import {
  selectAllEmployees,
  selectAllGuides,
  selectAllPackages,
  selectAllPayrolls,
  selectAllStaffTravelers,
  selectAllTravelers,
  selectEmployeesLoading,
  selectPackagesLoading,
  selectStaffLoading,
  selectTravelersLoading
} from '../../store/features/tenant-dashboard/selectors';
import { TenantDonutChart, TenantLineChart, TenantSparkline } from './tenant-dashboard.ui';
import {
  buildMonthlySeries,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatNumber,
  formatRelativeDate,
  trimText
} from './tenant-dashboard.utils';

@Component({
  selector: 'app-tenant-dashboard-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, TenantSparkline, TenantLineChart, TenantDonutChart],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="px-[var(--tenant-shell-x)] py-[var(--tenant-shell-y)]">
      <div class="grid gap-[var(--tenant-gap)] sm:grid-cols-2 2xl:grid-cols-4">
        <article *ngFor="let metric of metrics(); let index = index"
                 class="tenant-card tenant-reveal overflow-hidden p-[var(--tenant-card-pad)]"
                 [style.--tenant-delay]="(index * 70) + 'ms'">
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-xs font-semibold uppercase tracking-[0.22em] tenant-muted">{{ metric.label }}</p>
              <p class="mt-2.5 truncate text-[1.8rem] font-extrabold tracking-tight tenant-title">{{ metric.value }}</p>
              <p class="mt-1.5 text-sm tenant-muted">{{ metric.helper }}</p>
            </div>
            <div class="tenant-icon-badge h-11 w-11 shrink-0 text-[1.05rem]">
              <span class="material-symbols-rounded">{{ metric.icon }}</span>
            </div>
          </div>
          <div class="mt-4">
            <app-tenant-sparkline [values]="metric.sparkline" [seed]="metric.label"></app-tenant-sparkline>
          </div>
        </article>
      </div>

      <div class="mt-[var(--tenant-gap)] grid gap-[var(--tenant-gap)] xl:grid-cols-[minmax(0,1.45fr)_minmax(18.5rem,0.85fr)]">
        <div class="grid gap-[var(--tenant-gap)]">
          <article class="tenant-card tenant-reveal p-[var(--tenant-card-pad-lg)] [--tenant-delay:120ms]">
            <div class="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Operations overview</div>
                <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Portfolio and traveler momentum</h2>
                <p class="mt-1.5 text-sm tenant-muted">Track package value growth against traveler acquisition across the latest reporting window.</p>
              </div>

              <div class="flex items-center gap-3">
                <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">
                  {{ dashboardReady() ? 'Synced' : 'Refreshing' }}
                </span>
                <button type="button" class="tenant-secondary-button px-4 py-2 text-sm font-semibold" (click)="refreshAll()">
                  <span class="material-symbols-rounded text-base">refresh</span>
                  Refresh
                </button>
              </div>
            </div>

            <div class="mt-5">
              <app-tenant-line-chart
                [labels]="chartData().labels"
                [primary]="chartData().primary"
                [secondary]="chartData().secondary"
                primaryLabel="Package value"
                [highlightIndex]="chartHighlightIndex()"
                seed="overview"></app-tenant-line-chart>
            </div>

            <div class="mt-5 grid gap-3 md:grid-cols-3">
              <div *ngFor="let stat of portfolioStats()" class="tenant-card-soft p-3.5">
                <div class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">{{ stat.label }}</div>
                <div class="mt-2 text-xl font-extrabold tenant-title">{{ stat.value }}</div>
                <div class="mt-1.5 text-sm tenant-muted">{{ stat.meta }}</div>
              </div>
            </div>
          </article>

          <div class="grid gap-[var(--tenant-gap)] 2xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
            <article class="tenant-card tenant-reveal p-[var(--tenant-card-pad-lg)] [--tenant-delay:180ms]">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Travel packages</div>
                  <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Most valuable itineraries</h2>
                </div>
                <a routerLink="/tenant-dashboard/packages" class="tenant-chip px-4 py-2 text-sm font-semibold">View all</a>
              </div>

              <div *ngIf="spotlightPackages().length; else emptyPackages" class="mt-5 grid gap-3 md:grid-cols-3">
                <article *ngFor="let package of spotlightPackages(); let index = index"
                         class="tenant-card-soft overflow-hidden p-2.5">
                  <div class="tenant-spotlight h-32 rounded-[1.1rem]" [ngClass]="spotlightClass(index)">
                    <div class="tenant-spotlight-badge">{{ package.status || 'Live' }}</div>
                  </div>
                  <div class="px-1.5 pb-1.5 pt-3">
                    <div class="truncate text-base font-bold tenant-title">{{ package.name }}</div>
                    <div class="mt-1 text-sm tenant-muted">{{ package.durationDays }} day itinerary</div>
                    <div class="mt-3 flex items-end justify-between gap-3">
                      <div>
                        <div class="text-xl font-extrabold text-[var(--tenant-accent-strong)]">{{ formatCurrency(package.basePrice) }}</div>
                        <div class="text-xs tenant-muted">Base price</div>
                      </div>
                      <a routerLink="/tenant-dashboard/packages" class="tenant-primary-button px-3.5 py-1.5 text-sm font-semibold">Open</a>
                    </div>
                  </div>
                </article>
              </div>

              <ng-template #emptyPackages>
                <div class="mt-6 rounded-[1.25rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
                  Premium package cards will appear here once your catalog is loaded.
                </div>
              </ng-template>
            </article>

            <article class="tenant-card tenant-reveal p-[var(--tenant-card-pad-lg)] [--tenant-delay:220ms]">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Live activity</div>
                  <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Operational timeline</h2>
                </div>
                <span class="tenant-chip-accent px-3 py-2 text-xs font-semibold">{{ activityFeed().length }} events</span>
              </div>

              <div *ngIf="activityFeed().length; else emptyActivity" class="mt-5 space-y-3.5">
                <div *ngFor="let item of activityFeed()" class="flex items-start gap-3">
                  <div class="tenant-icon-badge mt-0.5 h-9 w-9 shrink-0 text-sm">
                    <span class="material-symbols-rounded">{{ item.icon }}</span>
                  </div>
                  <div class="min-w-0">
                    <div class="text-sm font-semibold tenant-title">{{ item.title }}</div>
                    <div class="mt-1 text-xs tenant-muted">{{ item.description }}</div>
                    <div class="mt-2 text-xs font-semibold text-[var(--tenant-accent-strong)]">{{ item.when }}</div>
                  </div>
                </div>
              </div>

              <ng-template #emptyActivity>
                <div class="mt-6 rounded-[1.25rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
                  Activity events will populate after the next sync cycle.
                </div>
              </ng-template>
            </article>
          </div>
        </div>

        <aside class="grid content-start gap-[var(--tenant-gap)]">
          <article class="tenant-card tenant-reveal overflow-hidden p-[var(--tenant-card-pad-lg)] [--tenant-delay:140ms]">
            <div class="flex items-start justify-between gap-4">
              <div>
                <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Workspace status</div>
                <h2 class="mt-1.5 text-lg font-extrabold tenant-title">{{ currentUser()?.tenantName || 'Tenant workspace' }}</h2>
                <p class="mt-1.5 text-sm tenant-muted">{{ currentUser()?.code || 'Tenant portal' }} | {{ currentUser()?.tenantStatus || 'Active workspace' }}</p>
              </div>
              <div class="tenant-icon-badge h-11 w-11 shrink-0 text-base">
                <span class="material-symbols-rounded">apartment</span>
              </div>
            </div>

            <div class="mt-4 grid gap-3">
              <div class="tenant-card-soft p-3.5">
                <div class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Plan</div>
                <div class="mt-1.5 text-base font-bold tenant-title">{{ currentUser()?.tenantSubscription?.planName || 'No plan' }}</div>
                <div class="mt-1 text-sm tenant-muted">Ends on {{ formatDate(currentUser()?.tenantSubscription?.planEndOn) }}</div>
              </div>
              <div class="tenant-card-soft p-3.5">
                <div class="text-xs font-semibold uppercase tracking-[0.2em] tenant-muted">Verification</div>
                <div class="mt-1.5 text-base font-bold tenant-title">
                  {{ currentUser()?.tenantVerification?.isVerified ? 'Verified' : 'Pending email verification' }}
                </div>
                <div class="mt-1 text-sm tenant-muted">
                  {{ currentUser()?.tenantVerification?.verificationLevel || 'Verification not completed yet' }}
                </div>
              </div>
            </div>

            <div class="mt-4 space-y-3.5">
              <div *ngFor="let bar of healthBars()">
                <div class="flex items-center justify-between gap-3">
                  <span class="text-sm font-semibold tenant-title">{{ bar.label }}</span>
                  <span class="text-sm tenant-muted">{{ bar.value }}</span>
                </div>
                <div class="mt-2 h-2.5 rounded-full bg-white/80">
                  <div class="h-full rounded-full bg-[linear-gradient(135deg,var(--tenant-accent),var(--tenant-accent-strong))]" [style.width.%]="bar.progress"></div>
                </div>
              </div>
            </div>

            <a routerLink="/tenant-dashboard/verification"
               class="tenant-primary-button mt-5 w-full px-4 py-2.5 text-sm font-semibold">
              Open verification center
            </a>
          </article>

          <article class="tenant-card tenant-reveal p-[var(--tenant-card-pad-lg)] [--tenant-delay:200ms]">
            <div>
              <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Team composition</div>
              <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Live workforce mix</h2>
            </div>
            <div class="mt-5">
              <app-tenant-donut-chart
                title="People"
                subtitle="Connected to your tenant"
                [segments]="teamSegments()"></app-tenant-donut-chart>
            </div>
          </article>

          <article class="tenant-card tenant-reveal p-[var(--tenant-card-pad-lg)] [--tenant-delay:240ms]">
            <div class="flex items-center justify-between gap-4">
              <div>
                <div class="text-xs font-semibold uppercase tracking-[0.24em] tenant-muted">Recent travelers</div>
                <h2 class="mt-1.5 text-lg font-extrabold tenant-title">Newest traveler records</h2>
              </div>
              <a routerLink="/tenant-dashboard/travelers" class="tenant-chip px-4 py-2 text-sm font-semibold">Manage</a>
            </div>

            <div class="mt-5 overflow-hidden rounded-[1rem] border border-[var(--tenant-border)]">
              <div class="tenant-table-header grid grid-cols-[minmax(0,1.15fr)_8rem] gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em]">
                <span>Name</span>
                <span>Created</span>
              </div>
              <div *ngIf="recentTravelers().length; else emptyTravelers">
                <div *ngFor="let traveler of recentTravelers()" class="grid grid-cols-[minmax(0,1.15fr)_8rem] gap-3 border-t border-[var(--tenant-border)] px-4 py-4 text-sm">
                  <div class="min-w-0">
                    <div class="truncate font-semibold tenant-title">{{ traveler.name }}</div>
                    <div class="mt-1 truncate tenant-muted">{{ traveler.email }}</div>
                  </div>
                  <div class="text-right tenant-muted">{{ formatDate(traveler.createdOn) }}</div>
                </div>
              </div>
            </div>

            <ng-template #emptyTravelers>
              <div class="mt-6 rounded-[1.25rem] border border-dashed border-[var(--tenant-border)] px-4 py-10 text-center text-sm tenant-muted">
                Traveler data will appear here after your first sync.
              </div>
            </ng-template>
          </article>
        </aside>
      </div>
    </section>
  `
})
export class TenantDashboardOverview implements OnInit {
  private readonly store = inject(Store);

  readonly currentUser = this.store.selectSignal(selectAuthUser);
  readonly packages = this.store.selectSignal(selectAllPackages);
  readonly employees = this.store.selectSignal(selectAllEmployees);
  readonly payrolls = this.store.selectSignal(selectAllPayrolls);
  readonly guides = this.store.selectSignal(selectAllGuides);
  readonly staffTravelers = this.store.selectSignal(selectAllStaffTravelers);
  readonly travelers = this.store.selectSignal(selectAllTravelers);
  readonly packagesLoading = this.store.selectSignal(selectPackagesLoading);
  readonly employeesLoading = this.store.selectSignal(selectEmployeesLoading);
  readonly staffLoading = this.store.selectSignal(selectStaffLoading);
  readonly travelersLoading = this.store.selectSignal(selectTravelersLoading);

  readonly dashboardReady = computed(() =>
    !(this.packagesLoading() || this.employeesLoading() || this.staffLoading() || this.travelersLoading())
  );

  readonly chartData = computed(() => {
    const packageSeries = buildMonthlySeries(this.packages(), item => item.createdOn, item => item.basePrice, 7);
    const travelerSeries = buildMonthlySeries(this.travelers(), item => item.createdOn, () => 1, 7);

    return {
      labels: packageSeries.labels,
      primary: packageSeries.values,
      secondary: travelerSeries.values
    };
  });

  readonly chartHighlightIndex = computed(() => Math.max(this.chartData().labels.length - 2, 0));

  readonly metrics = computed(() => {
    const packages = this.packages();
    const employees = this.employees();
    const travelers = this.travelers();
    const payrolls = this.payrolls();
    const guides = this.guides();
    const travelerAccounts = this.staffTravelers();
    const activeEmployees = employees.filter(item => item.isActive).length;
    const payrollValue = payrolls.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);

    return [
      {
        label: 'Packages',
        value: formatNumber(packages.length),
        helper: `${packages.filter(item => (item.status || '').toLowerCase().includes('active')).length} active itineraries`,
        icon: 'inventory_2',
        sparkline: this.chartData().primary
      },
      {
        label: 'Employees',
        value: formatNumber(activeEmployees),
        helper: `${employees.length} total employees`,
        icon: 'badge',
        sparkline: employees.map((_, index) => index + 1).slice(-6)
      },
      {
        label: 'Travelers',
        value: formatNumber(travelers.length),
        helper: `${guides.length + travelerAccounts.length} staff accounts connected`,
        icon: 'luggage',
        sparkline: this.chartData().secondary
      },
      {
        label: 'Payroll',
        value: formatCurrency(payrollValue),
        helper: `${payrolls.length} payroll records loaded`,
        icon: 'payments',
        sparkline: payrolls.map(item => Number(item.netSalary || 0)).slice(0, 6)
      }
    ];
  });

  readonly portfolioStats = computed(() => {
    const packages = this.packages();
    const employees = this.employees();
    const guides = this.guides();
    const staffTravelers = this.staffTravelers();
    const portfolioValue = packages.reduce((sum, item) => sum + Number(item.basePrice || 0), 0);

    return [
      {
        label: 'Portfolio value',
        value: formatCurrency(portfolioValue),
        meta: 'Combined base value across active itineraries'
      },
      {
        label: 'Active employees',
        value: formatNumber(employees.filter(item => item.isActive).length),
        meta: 'Team members currently ready for operations'
      },
      {
        label: 'Connected guides',
        value: formatNumber(guides.length + staffTravelers.length),
        meta: 'Support accounts linked to the workspace'
      }
    ];
  });

  readonly teamSegments = computed(() => {
    const employees = this.employees();
    const activeEmployees = employees.filter(item => item.isActive).length;

    return [
      { label: 'Active Employees', value: activeEmployees, meta: `${employees.length} employee records` },
      { label: 'Guides', value: this.guides().length, meta: 'Guide accounts' },
      { label: 'Traveler Accounts', value: this.staffTravelers().length, meta: 'Internal traveler logins' },
      { label: 'Travelers', value: this.travelers().length, meta: 'External traveler profiles' }
    ];
  });

  readonly spotlightPackages = computed(() => [...this.packages()].sort((a, b) => b.basePrice - a.basePrice).slice(0, 3));
  readonly recentTravelers = computed(() =>
    [...this.travelers()]
      .sort((a, b) => new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime())
      .slice(0, 5)
  );

  readonly activityFeed = computed(() => {
    const events = [
      ...this.packages().slice(0, 3).map(item => ({
        icon: 'inventory_2',
        title: `${item.name} was published`,
        description: `Package portfolio value ${formatCurrency(item.basePrice)} across ${item.durationDays} days.`,
        when: formatRelativeDate(item.createdOn),
        timestamp: new Date(item.createdOn).getTime()
      })),
      ...this.travelers().slice(0, 3).map(item => ({
        icon: 'luggage',
        title: `${item.name} joined the traveler directory`,
        description: trimText(item.email, 42),
        when: formatRelativeDate(item.createdOn),
        timestamp: new Date(item.createdOn).getTime()
      })),
      ...this.payrolls().filter(item => item.paidOn).slice(0, 2).map(item => ({
        icon: 'payments',
        title: `Payroll settled for ${item.employeeName}`,
        description: `${formatCurrency(item.netSalary)} marked paid`,
        when: formatRelativeDate(item.paidOn),
        timestamp: new Date(item.paidOn || 0).getTime()
      }))
    ];

    const verification = this.currentUser()?.tenantVerification;
    if (verification?.verifiedOn) {
      events.push({
        icon: 'verified',
        title: 'Tenant verification synced',
        description: verification.verificationLevel || 'Verification completed',
        when: formatRelativeDate(verification.verifiedOn),
        timestamp: new Date(verification.verifiedOn).getTime()
      });
    }

    return events
      .filter(item => !Number.isNaN(item.timestamp))
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 6);
  });

  readonly healthBars = computed(() => {
    const travelers = this.travelers().length;
    const employees = this.employees().length;
    const packages = this.packages().length;
    const verified = this.currentUser()?.tenantVerification?.isVerified ? 100 : 42;

    return [
      {
        label: 'Traveler coverage',
        value: formatCompactNumber(travelers),
        progress: Math.min(Math.max(travelers * 8, 12), 100)
      },
      {
        label: 'Team readiness',
        value: formatCompactNumber(employees),
        progress: Math.min(Math.max(employees * 10, 16), 100)
      },
      {
        label: 'Portfolio depth',
        value: formatCompactNumber(packages),
        progress: Math.min(Math.max(packages * 14, 20), 100)
      },
      {
        label: 'Verification status',
        value: verified === 100 ? 'Ready' : 'Pending',
        progress: verified
      }
    ];
  });

  ngOnInit(): void {
    this.refreshAll();
  }

  refreshAll(): void {
    const now = new Date();
    this.store.dispatch(TenantDashboardActions.loadPackages({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadEmployees({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadGuides({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadStaffTravelers({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadTravelers({ force: true }));
    this.store.dispatch(TenantDashboardActions.loadPayroll({ year: now.getFullYear(), month: now.getMonth() + 1 }));
  }

  spotlightClass(index: number): string {
    return ['tenant-spotlight-a', 'tenant-spotlight-b', 'tenant-spotlight-c'][index % 3];
  }

  protected readonly formatCurrency = formatCurrency;
  protected readonly formatDate = formatDate;
}
