import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { TenantsActions } from '../../store/features/tenants/actions';
import { selectAllTenants, selectTenantsLoading } from '../../store/features/tenants/selectors';
import { UsersActions } from '../../store/features/users/actions';
import { selectAllUsers, selectUsersLoading } from '../../store/features/users/selectors';
import { SubscriptionsActions } from '../../store/features/subscriptions/actions';
import { selectAllPlans, selectPlansLoading } from '../../store/features/subscriptions/selectors';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CommonDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auto-cols-fr max-w-7xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Platform Overview</h1>
        <button (click)="loadStats()" class="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 shadow-sm p-2 px-4 rounded-xl transition-all font-medium text-sm flex gap-2 items-center">
          <span class="material-symbols-rounded text-sm" [class.animate-spin]="loading()">refresh</span> Refresh
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div *ngFor="let stat of stats()" class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div class="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity duration-300" [ngClass]="stat.bgColor"></div>
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xs font-bold text-gray-500 uppercase tracking-wider">{{ stat.title }}</h3>
            <div class="p-2 rounded-xl" [ngClass]="stat.iconBg">
              <span class="material-symbols-rounded text-xl" [ngClass]="stat.iconColor">{{ stat.icon }}</span>
            </div>
          </div>
          <div class="text-4xl font-black text-gray-900">{{ stat.value !== null ? stat.value : '-' }}</div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 class="text-lg font-bold text-gray-800 flex gap-2 items-center">
              <span class="material-symbols-rounded text-blue-500">business</span> Recent Tenants
            </h2>
          </div>
          <div class="p-6 text-center text-gray-500 py-16 flex flex-col items-center justify-center">
            <div class="bg-gray-50 p-4 rounded-full mb-3">
              <span class="material-symbols-rounded text-4xl text-gray-300">analytics</span>
            </div>
            <p class="font-medium text-gray-600">Select Tenants page to view</p>
            <p class="text-sm text-gray-400 mt-1">Tenant analytics will appear here</p>
          </div>
        </div>
        
        <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
          <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 class="text-lg font-bold text-gray-800 flex gap-2 items-center">
              <span class="material-symbols-rounded text-amber-500">history</span> Action Logs
            </h2>
          </div>
          <div class="p-6 text-center text-gray-500 py-16 flex flex-col items-center justify-center">
            <div class="bg-gray-50 p-4 rounded-full mb-3">
              <span class="material-symbols-rounded text-4xl text-gray-300">data_exploration</span>
            </div>
            <p class="font-medium text-gray-600">Access Audit Logs for history</p>
            <p class="text-sm text-gray-400 mt-1">System events are tracked automatically</p>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm mt-8">
        <div class="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h2 class="text-lg font-bold text-gray-800 flex gap-2 items-center">
            <span class="material-symbols-rounded text-emerald-500">workspace_premium</span> Subscription Plans
          </h2>
          <span class="text-xs text-gray-500">{{ plans().length }} plans loaded</span>
        </div>

        <div *ngIf="plansLoading()" class="px-6 py-12 text-center text-gray-500">
          <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
          <p>Loading subscription plans...</p>
        </div>

        <div *ngIf="!plansLoading() && plans().length === 0" class="px-6 py-12 text-center text-gray-500">
          <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
          <p>No subscription plans available.</p>
        </div>

        <div *ngIf="!plansLoading() && plans().length > 0" class="divide-y divide-gray-100">
          <div *ngFor="let plan of plans()" class="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div class="flex items-center gap-3">
                <h3 class="text-base font-bold text-gray-900">{{ plan.name }}</h3>
                <span class="rounded-full px-2.5 py-1 text-xs font-semibold"
                      [class.bg-emerald-50]="plan.isActive"
                      [class.text-emerald-700]="plan.isActive"
                      [class.bg-slate-100]="!plan.isActive"
                      [class.text-slate-500]="!plan.isActive">
                  {{ plan.isActive ? 'Active' : 'Inactive' }}
                </span>
              </div>
              <div class="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                <span>$ {{ plan.priceMonthly || 0 }}/mo</span>
                <span>{{ plan.durationDays || 0 }} days</span>
                <span>{{ activeTenantCount(plan) }} active tenants</span>
              </div>
            </div>

            <button (click)="openPlanDetails(plan)"
                    class="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100">
              <span class="material-symbols-rounded text-base">visibility</span>
              View
            </button>
          </div>
        </div>
      </div>

      <app-common-dialog
        [visible]="!!selectedPlan()"
        [title]="selectedPlan()?.name || 'Subscription Plan'"
        eyebrow="Subscription Details"
        subtitle="Plan features, pricing, tenant usage, and lifecycle metadata."
        maxWidth="3xl"
        headerVariant="light"
        (closed)="closePlanDetails()">
        <div *ngIf="selectedPlan()" class="p-6 space-y-6">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="rounded-2xl border border-gray-200 bg-gray-50 p-4">
              <div class="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Pricing</div>
              <div class="mt-3 space-y-2 text-sm text-gray-700">
                <div class="flex items-center justify-between"><span>Monthly</span><span class="font-semibold">$ {{ selectedPlan()?.priceMonthly || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Yearly</span><span class="font-semibold">$ {{ selectedPlan()?.priceYearly || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Duration</span><span class="font-semibold">{{ selectedPlan()?.durationDays || 0 }} days</span></div>
              </div>
            </div>

            <div class="rounded-2xl border border-gray-200 bg-gray-50 p-4">
              <div class="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Usage</div>
              <div class="mt-3 space-y-2 text-sm text-gray-700">
                <div class="flex items-center justify-between"><span>Max Users</span><span class="font-semibold">{{ selectedPlan()?.maxUsers || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Max Leads / Month</span><span class="font-semibold">{{ selectedPlan()?.maxLeadsPerMonth || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Active Tenant Count</span><span class="font-semibold">{{ activeTenantCount(selectedPlan()) }}</span></div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="rounded-2xl border border-gray-200 bg-white p-4">
              <div class="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Plan Metadata</div>
              <div class="mt-3 space-y-2 text-sm text-gray-700">
                <div class="flex items-center justify-between"><span>Status</span><span class="font-semibold">{{ selectedPlan()?.isActive ? 'Active' : 'Inactive' }}</span></div>
                <div class="flex items-center justify-between"><span>Created On</span><span class="font-semibold">{{ planCreatedOn(selectedPlan()) | date:'medium' }}</span></div>
                <div class="flex items-center justify-between"><span>Plan ID</span><span class="font-mono text-xs">{{ selectedPlan()?.id }}</span></div>
              </div>
            </div>

            <div class="rounded-2xl border border-gray-200 bg-white p-4">
              <div class="text-xs font-bold uppercase tracking-[0.18em] text-gray-500">Feature Summary</div>
              <div class="mt-3 flex flex-wrap gap-2" *ngIf="planFeatures(selectedPlan()).length; else noPlanFeatures">
                <span *ngFor="let feature of planFeatures(selectedPlan())"
                      class="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                  {{ feature }}
                </span>
              </div>
              <ng-template #noPlanFeatures>
                <p class="mt-3 text-sm text-gray-500">No explicit feature list came from the API for this plan.</p>
              </ng-template>
            </div>
          </div>
        </div>
      </app-common-dialog>
    </div>
  `
})
export class Dashboard implements OnInit {
  private store = inject(Store);
  tenants = this.store.selectSignal(selectAllTenants);
  users = this.store.selectSignal(selectAllUsers);
  plans = this.store.selectSignal(selectAllPlans);
  tenantsLoading = this.store.selectSignal(selectTenantsLoading);
  usersLoading = this.store.selectSignal(selectUsersLoading);
  plansLoading = this.store.selectSignal(selectPlansLoading);
  selectedPlan = signal<any>(null);

  loading = computed(() => this.tenantsLoading() || this.usersLoading() || this.plansLoading());
  stats = computed(() => [
    { title: 'Total Tenants', value: this.tenants().length, icon: 'business', iconBg: 'bg-blue-50', iconColor: 'text-blue-600', bgColor: 'from-blue-600 to-indigo-600' },
    { title: 'Active Tenants', value: this.tenants().filter((tenant: any) => tenant.isActive).length, icon: 'factory', iconBg: 'bg-green-50', iconColor: 'text-green-600', bgColor: 'from-green-600 to-emerald-600' },
    { title: 'Platform Users', value: this.users().length, icon: 'group', iconBg: 'bg-purple-50', iconColor: 'text-purple-600', bgColor: 'from-purple-600 to-fuchsia-600' },
    { title: 'Subscription Plans', value: this.plans().length, icon: 'local_offer', iconBg: 'bg-amber-50', iconColor: 'text-amber-600', bgColor: 'from-amber-600 to-orange-600' }
  ]);

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.store.dispatch(TenantsActions.loadTenants({ force: true }));
    this.store.dispatch(UsersActions.loadUsers({ force: true }));
    this.store.dispatch(SubscriptionsActions.loadPlans({ force: true }));
  }

  openPlanDetails(plan: any) {
    this.selectedPlan.set(plan);
  }

  closePlanDetails() {
    this.selectedPlan.set(null);
  }

  planFeatures(plan: any): string[] {
    const raw = plan?.features ?? plan?.planFeatures ?? plan?.featureList ?? plan?.benefits;

    if (Array.isArray(raw)) {
      return raw.map(item => typeof item === 'string' ? item : item?.name || item?.label || JSON.stringify(item)).filter(Boolean);
    }

    if (typeof raw === 'string') {
      return raw
        .split(/[\n,;|]+/)
        .map((item: string) => item.trim())
        .filter(Boolean);
    }

    return [];
  }

  planCreatedOn(plan: any): string | null {
    return plan?.createdOn || plan?.createdAt || plan?.createdDate || null;
  }

  activeTenantCount(plan: any): number {
    if (!plan) {
      return 0;
    }

    return this.tenants().filter((tenant: any) => {
      const subscription = tenant?.subscription;
      const matchesPlanId = subscription?.planId && subscription.planId === plan.id;
      const matchesPlanName = subscription?.planName && subscription.planName === plan.name;
      return tenant?.isActive && (matchesPlanId || matchesPlanName);
    }).length;
  }
}
