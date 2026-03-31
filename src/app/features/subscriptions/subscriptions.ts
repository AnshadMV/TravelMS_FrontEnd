import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { StatusBadge } from '../../shared/components/common/status-badge';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [CommonModule, StatusBadge],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Subscriptions</h1>
          <p class="text-slate-400 mt-1">Manage plans and tenant subscriptions</p>
        </div>
        <button class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <span class="material-symbols-rounded">add</span> Create Plan
        </button>
      </div>

      <!-- Tabs -->
      <div class="flex border-b border-navy-800 space-x-8">
        <button [class.text-blue-500]="activeTab() === 'plans'" [class.border-blue-500]="activeTab() === 'plans'" [class.border-transparent]="activeTab() !== 'plans'" [class.text-slate-400]="activeTab() !== 'plans'" (click)="setTab('plans')" class="pb-3 px-1 border-b-2 font-medium transition-colors hover:text-slate-200">
          Subscription Plans
        </button>
        <button [class.text-blue-500]="activeTab() === 'tenant-subs'" [class.border-blue-500]="activeTab() === 'tenant-subs'" [class.border-transparent]="activeTab() !== 'tenant-subs'" [class.text-slate-400]="activeTab() !== 'tenant-subs'" (click)="setTab('tenant-subs')" class="pb-3 px-1 border-b-2 font-medium transition-colors hover:text-slate-200">
          Tenant Subscriptions
        </button>
      </div>

      <!-- Plans Tab -->
      <div *ngIf="activeTab() === 'plans'" class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search plans..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-200">
          </div>
          <button (click)="loadPlans()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">Plan Name</th>
                <th class="px-6 py-4 font-medium">Pricing</th>
                <th class="px-6 py-4 font-medium">Limits</th>
                <th class="px-6 py-4 font-medium">Status / duration</th>
                <th class="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              <tr *ngIf="loadingPlans()">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading plans...</p>
                </td>
              </tr>
              <tr *ngIf="!loadingPlans() && plans().length === 0">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No plans found.</p>
                </td>
              </tr>
              <tr *ngFor="let p of plans()" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4 font-medium text-black">{{p.name}}</td>
                <td class="px-6 py-4">
                  <div class="text-slate-300">$ {{p.priceMonthly}}/mo</div>
                  <div class="text-xs text-slate-500">$ {{p.priceYearly}}/yr</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-xs text-slate-400"><span class="text-slate-300">{{p.maxUsers}}</span> Users max</div>
                  <div class="text-xs text-slate-400"><span class="text-slate-300">{{p.maxLeadsPerMonth}}</span> Leads/mo</div>
                </td>
                <td class="px-6 py-4">
                  <app-status-badge [status]="p.isActive ? 'Active' : 'Inactive'"></app-status-badge>
                  <div class="text-xs text-slate-500 mt-1">{{p.durationDays}} days</div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">edit</button>
                    <button (click)="togglePlanStatus(p)" class="w-8 h-8 rounded-lg bg-navy-800 text-amber-400 hover:bg-amber-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">toggle_on</button>
                    <button (click)="deletePlan(p.id)" class="w-8 h-8 rounded-lg bg-navy-800 text-red-400 hover:bg-red-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Tenants Subscriptions Tab -->
      <div *ngIf="activeTab() === 'tenant-subs'" class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search subscriptions..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-200">
          </div>
          <button (click)="loadTenantSubs()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">Tenant</th>
                <th class="px-6 py-4 font-medium">Plan / Status</th>
                <th class="px-6 py-4 font-medium">Validity</th>
                <th class="px-6 py-4 font-medium">Auto Renew</th>
                <th class="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              <tr *ngIf="loadingSubs()">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading tenant subscriptions...</p>
                </td>
              </tr>
              <tr *ngIf="!loadingSubs() && subs().length === 0">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No tenant subscriptions found.</p>
                </td>
              </tr>
              <tr *ngFor="let s of subs()" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="font-medium text-white">{{s.tenantName}}</div>
                  <div class="text-xs text-slate-500 mt-1 uppercase">{{s.tenantCode}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-blue-400 font-medium pb-1.5">{{s.planName}}</div>
                  <app-status-badge [status]="s.statusLabel"></app-status-badge>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-slate-300">{{s.startDate | date:'shortDate'}}</span> - 
                    <span class="text-slate-300">{{s.endDate | date:'shortDate'}}</span>
                  </div>
                  <div class="w-full bg-navy-800 rounded-full h-1.5 mt-2 overflow-hidden">
                    <div class="h-1.5 rounded-full" 
                         [style.width.%]="getRemainingPercentage(s.startDate, s.endDate)"
                         [class.bg-green-500]="s.daysRemaining > 30"
                         [class.bg-amber-500]="s.daysRemaining <= 30 && s.daysRemaining > 7"
                         [class.bg-red-500]="s.daysRemaining <= 7"></div>
                  </div>
                  <div class="text-xs text-slate-500 mt-1 text-right">{{s.daysRemaining}} days left</div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-1.5" [class.text-green-400]="s.autoRenew" [class.text-slate-500]="!s.autoRenew">
                    <span class="material-symbols-rounded text-lg">{{s.autoRenew ? 'autorenew' : 'block'}}</span>
                    <span class="text-xs">{{s.autoRenew ? 'Enabled' : 'Disabled'}}</span>
                  </div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button class="px-3 py-1.5 rounded bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all text-xs font-medium shadow material-symbols-rounded">edit_calendar</button>
                    <button (click)="cancelSub(s.tenantId)" class="px-3 py-1.5 rounded bg-navy-800 text-red-400 hover:bg-red-500 hover:text-white transition-all text-xs font-medium shadow material-symbols-rounded">cancel</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class Subscriptions implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);

  activeTab = signal<'plans' | 'tenant-subs'>('plans');
  loadingPlans = signal(false);
  loadingSubs = signal(false);
  plans = signal<any[]>([]);
  subs = signal<any[]>([]);

  ngOnInit() {
    this.loadPlans();
  }

  setTab(tab: 'plans' | 'tenant-subs') {
    this.activeTab.set(tab);
    if (tab === 'plans' && this.plans().length === 0) this.loadPlans();
    if (tab === 'tenant-subs' && this.subs().length === 0) this.loadTenantSubs();
  }

  loadPlans() {
    this.loadingPlans.set(true);
    this.api.get<any[]>('/api/platform/plans/getAll').subscribe({
      next: (res) => {
        this.plans.set(res.data || []);
        this.loadingPlans.set(false);
      },
      error: (err) => {
        this.toast.error('Failed to load plans');
        this.loadingPlans.set(false);
      }
    });
  }

  loadTenantSubs() {
    this.loadingSubs.set(true);
    this.api.get<any[]>('/api/platform/tenants/getBySubscriptions').subscribe({
      next: (res) => {
        // Mock computation for days remaining if not present
        const data = (res.data || []).map(s => {
          if (s.daysRemaining === undefined && s.endDate) {
            const end = new Date(s.endDate).getTime();
            const now = new Date().getTime();
            s.daysRemaining = Math.max(0, Math.ceil((end - now) / (1000 * 3600 * 24)));
          } else {
            s.daysRemaining = s.daysRemaining || 0;
          }
          if (!s.statusLabel) {
            s.statusLabel = s.daysRemaining > 0 ? 'Active' : 'Expired';
          }
          return s;
        });
        this.subs.set(data);
        this.loadingSubs.set(false);
      },
      error: (err) => {
        this.toast.error('Failed to load subscriptions');
        this.loadingSubs.set(false);
      }
    });
  }

  getRemainingPercentage(startStr: string, endStr: string): number {
    if (!startStr || !endStr) return 0;
    const start = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();
    const now = new Date().getTime();
    const total = end - start;
    if (total <= 0) return 0;
    const remaining = end - now;
    const percent = Math.min(100, Math.max(0, (remaining / total) * 100));
    return percent;
  }

  togglePlanStatus(plan: any) {
    this.api.put(`/api/platform/plans/${plan.id}/toggle-status`, {}).subscribe({
      next: () => {
        this.toast.success('Success', `Plan ${plan.name} toggled`);
        this.loadPlans();
      },
      error: () => this.toast.error('Error', 'Failed to toggle plan')
    });
  }

  deletePlan(id: string) {
    if (confirm('Are you sure you want to delete this plan?')) {
      this.api.delete(`/api/platform/plans/${id}/delete`).subscribe({
        next: () => { this.toast.success('Success', 'Plan deleted'); this.loadPlans(); },
        error: () => this.toast.error('Error', 'Failed to delete plan')
      });
    }
  }

  cancelSub(tenantId: string) {
    if (confirm('Are you sure you want to cancel subscription?')) {
      this.api.put(`/api/platform/tenants/${tenantId}/subscription/cancel`, {}).subscribe({
        next: () => { this.toast.success('Success', 'Subscription cancelled'); this.loadTenantSubs(); },
        error: () => this.toast.error('Error', 'Failed to cancel')
      });
    }
  }
}
