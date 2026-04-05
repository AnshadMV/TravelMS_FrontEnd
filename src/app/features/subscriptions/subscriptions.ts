import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { CommonDialog } from '../../shared/components/common/common-dialog';
import { ConfirmDialog } from '../../shared/components/common/confirm-dialog';
import { StatusBadge } from '../../shared/components/common/status-badge';
import { ToastService } from '../../shared/services/toast.service';
import { SubscriptionsActions } from '../../store/features/subscriptions/actions';
import {
  selectAllPlans,
  selectAllTenantSubscriptions,
  selectPlansLoading,
  selectSubscriptionsMutationLoading,
  selectTenantSubscriptionsLoading
} from '../../store/features/subscriptions/selectors';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, StatusBadge, CommonDialog, ConfirmDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-black tracking-tight">Subscriptions</h1>
          <p class="text-slate-400 mt-1">Manage plans and tenant subscriptions</p>
        </div>
        <button (click)="openCreatePlanDialog()" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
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
            <input type="text" placeholder="Search plans..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-500">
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
                  <div class="text-xs text-slate-400"><span class="text-slate-300">{{p.maxPackages}}</span> Packages</div>
                </td>
                <td class="px-6 py-4">
                  <app-status-badge [status]="p.isActive ? 'Active' : 'Inactive'"></app-status-badge>
                  <div class="text-xs text-slate-500 mt-1">{{p.durationDays}} days</div>
                  <div class="text-xs text-slate-500 mt-1">{{p.activeTenantCount || 0}} active tenants</div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button (click)="openEditPlanDialog(p)" class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">edit</button>
                    <button (click)="openPlanDetails(p)" class="w-8 h-8 rounded-lg bg-navy-800 text-cyan-400 hover:bg-cyan-500 hover:text-white transition-all shadow material-symbols-rounded text-sm">visibility</button>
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
            <input type="text" placeholder="Search subscriptions..." class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-500">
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
                  <div class="font-medium text-black">{{s.tenantName}}</div>
                  <div class="text-xs text-slate-500 mt-1 uppercase">{{s.tenantCode}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-blue-400 font-medium pb-1.5">{{s.planName}}</div>
                  <app-status-badge [status]="s.statusLabel"></app-status-badge>
                </td>
                <td class="px-6 py-4">
                  <div class="text-xs text-slate-500 mb-1">
                    <span>{{ s.isActive ? 'Active tenant' : 'Inactive tenant' }}</span>
                    <span class="px-1">·</span>
                    <span>{{ s.isVerified ? 'Verified' : 'Unverified' }}</span>
                  </div>
                  <div class="flex items-center gap-2 mb-1">
                    <span class="text-slate-500">{{s.startDate | date:'shortDate'}}</span> - 
                    <span class="text-slate-500">{{s.endDate | date:'shortDate'}}</span>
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
                  <div class="text-xs text-slate-500 mt-1">$ {{s.priceMonthly}} / month</div>
                  <div class="text-xs text-slate-500">$ {{s.priceYearly}} / year</div>
                </td>
               
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <app-common-dialog
        [visible]="showCreatePlanDialog()"
        title="Create Subscription Plan"
        eyebrow="Plan Builder"
        subtitle="Create a new subscription plan with pricing, limits, and enabled features."
        maxWidth="3xl"
        headerVariant="light"
        (closed)="closeCreatePlanDialog()">
        <form [formGroup]="createPlanForm" (ngSubmit)="submitCreatePlan()" class="flex flex-col">
          <div class="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Plan Name <span class="text-red-500">*</span></label>
              <input type="text" formControlName="name" placeholder="Enterprise" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Duration Days <span class="text-red-500">*</span></label>
              <input type="number" formControlName="durationDays" min="1" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Monthly Price <span class="text-red-500">*</span></label>
              <input type="number" formControlName="priceMonthly" min="0" step="0.01" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Yearly Price <span class="text-red-500">*</span></label>
              <input type="number" formControlName="priceYearly" min="0" step="0.01" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Max Users <span class="text-red-500">*</span></label>
              <input type="number" formControlName="maxUsers" min="1" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Max Leads Per Month <span class="text-red-500">*</span></label>
              <input type="number" formControlName="maxLeadsPerMonth" min="0" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Max Packages <span class="text-red-500">*</span></label>
              <input type="number" formControlName="maxPackages" min="0" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Features JSON <span class="text-red-500">*</span></label>
              <textarea formControlName="featuresJson" rows="8" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900"></textarea>
              <p class="mt-2 text-xs text-slate-500">Use valid JSON with feature names mapped to true or false values.</p>
            </div>
          </div>
          <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button type="button" (click)="closeCreatePlanDialog()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" [disabled]="mutationLoading() || createPlanForm.invalid" class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              <span *ngIf="mutationLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
              {{ mutationLoading() ? 'Creating...' : 'Create Plan' }}
            </button>
          </div>
        </form>
      </app-common-dialog>

      <app-common-dialog
        [visible]="showEditPlanDialog()"
        title="Edit Subscription Plan"
        eyebrow="Plan Builder"
        subtitle="Update plan pricing, limits, and enabled features."
        maxWidth="3xl"
        headerVariant="light"
        (closed)="closeEditPlanDialog()">
        <form [formGroup]="editPlanForm" (ngSubmit)="submitEditPlan()" class="flex flex-col">
          <div class="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Plan Name <span class="text-red-500">*</span></label>
              <input type="text" formControlName="name" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Duration Days <span class="text-red-500">*</span></label>
              <input type="number" formControlName="durationDays" min="1" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Monthly Price <span class="text-red-500">*</span></label>
              <input type="number" formControlName="priceMonthly" min="0" step="0.01" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Yearly Price <span class="text-red-500">*</span></label>
              <input type="number" formControlName="priceYearly" min="0" step="0.01" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Max Users <span class="text-red-500">*</span></label>
              <input type="number" formControlName="maxUsers" min="1" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Max Leads Per Month <span class="text-red-500">*</span></label>
              <input type="number" formControlName="maxLeadsPerMonth" min="0" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1">Max Packages <span class="text-red-500">*</span></label>
              <input type="number" formControlName="maxPackages" min="0" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
            </div>
            <div class="md:col-span-2">
              <label class="block text-sm font-semibold text-gray-700 mb-1">Features JSON <span class="text-red-500">*</span></label>
              <textarea formControlName="featuresJson" rows="8" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900"></textarea>
            </div>
          </div>
          <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
            <button type="button" (click)="closeEditPlanDialog()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" [disabled]="mutationLoading() || editPlanForm.invalid" class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              <span *ngIf="mutationLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
              {{ mutationLoading() ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </app-common-dialog>

      <app-common-dialog
        [visible]="!!selectedPlan()"
        [title]="selectedPlan()?.name || 'Subscription Plan'"
        eyebrow="Subscription Details"
        subtitle="Expanded view of plan features and lifecycle information."
        maxWidth="3xl"
        (closed)="closePlanDetails()">
        <div *ngIf="selectedPlan()" class="p-6 space-y-6">
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div class="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Pricing</div>
              <div class="mt-3 space-y-2">
                <div class="flex items-center justify-between"><span>Monthly</span><span class="font-semibold">$ {{ selectedPlan()?.priceMonthly || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Yearly</span><span class="font-semibold">$ {{ selectedPlan()?.priceYearly || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Duration</span><span class="font-semibold">{{ selectedPlan()?.durationDays || 0 }} days</span></div>
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div class="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Capacity</div>
              <div class="mt-3 space-y-2">
                <div class="flex items-center justify-between"><span>Max Users</span><span class="font-semibold">{{ selectedPlan()?.maxUsers || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Max Leads / Month</span><span class="font-semibold">{{ selectedPlan()?.maxLeadsPerMonth || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Max Packages</span><span class="font-semibold">{{ selectedPlan()?.maxPackages || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Active Tenants</span><span class="font-semibold">{{ selectedPlan()?.activeTenantCount || 0 }}</span></div>
                <div class="flex items-center justify-between"><span>Status</span><span class="font-semibold">{{ selectedPlan()?.isActive ? 'Active' : 'Inactive' }}</span></div>
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 bg-white p-4">
            <div class="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Features</div>
            <div class="mt-3 flex flex-wrap gap-2" *ngIf="planFeatures(selectedPlan()).length; else noPlanFeatures">
              <span *ngFor="let feature of planFeatures(selectedPlan())" class="rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                {{ feature }}
              </span>
            </div>
            <ng-template #noPlanFeatures>
              <p class="mt-3 text-sm text-slate-500">No explicit features were returned for this plan.</p>
            </ng-template>
          </div>
        </div>
      </app-common-dialog>

      <app-confirm-dialog
        [visible]="showDeletePlanDialog()"
        title="Delete Plan"
        message="Are you sure you want to delete this subscription plan? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        (confirmed)="confirmDeletePlan()"
        (cancelled)="closeDeletePlanDialog()">
      </app-confirm-dialog>
    </div>
  `
})
export class Subscriptions implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);

  activeTab = signal<'plans' | 'tenant-subs'>('plans');
  loadingPlans = this.store.selectSignal(selectPlansLoading);
  loadingSubs = this.store.selectSignal(selectTenantSubscriptionsLoading);
  mutationLoading = this.store.selectSignal(selectSubscriptionsMutationLoading);
  plans = this.store.selectSignal(selectAllPlans);
  subs = this.store.selectSignal(selectAllTenantSubscriptions);
  selectedPlan = signal<any>(null);
  showCreatePlanDialog = signal(false);
  showEditPlanDialog = signal(false);
  showDeletePlanDialog = signal(false);
  pendingDeletePlanId = signal<string | null>(null);
  editingPlanId = signal<string | null>(null);
  createPlanForm = this.fb.group({
    name: ['', Validators.required],
    priceMonthly: [0, [Validators.required, Validators.min(0)]],
    priceYearly: [0, [Validators.required, Validators.min(0)]],
    maxUsers: [1, [Validators.required, Validators.min(1)]],
    maxLeadsPerMonth: [0, [Validators.required, Validators.min(0)]],
    maxPackages: [0, [Validators.required, Validators.min(0)]],
    featuresJson: ['{\n  "LeadManagement": true,\n  "PackageManagement": true,\n  "BookingManagement": true,\n  "InvoiceGeneration": true,\n  "Reports": true,\n  "WhatsAppIntegration": true,\n  "RoleBasedAccess": true\n}', Validators.required],
    durationDays: [30, [Validators.required, Validators.min(1)]]
  });
  editPlanForm = this.fb.group({
    name: ['', Validators.required],
    priceMonthly: [0, [Validators.required, Validators.min(0)]],
    priceYearly: [0, [Validators.required, Validators.min(0)]],
    maxUsers: [1, [Validators.required, Validators.min(1)]],
    maxLeadsPerMonth: [0, [Validators.required, Validators.min(0)]],
    maxPackages: [0, [Validators.required, Validators.min(0)]],
    featuresJson: ['{}', Validators.required],
    durationDays: [30, [Validators.required, Validators.min(1)]]
  });

  ngOnInit() {
    this.loadPlans();
  }

  setTab(tab: 'plans' | 'tenant-subs') {
    this.activeTab.set(tab);
    if (tab === 'plans' && this.plans().length === 0) this.loadPlans();
    if (tab === 'tenant-subs' && this.subs().length === 0) this.loadTenantSubs();
  }

  loadPlans() {
    this.store.dispatch(SubscriptionsActions.loadPlans({ force: true }));
  }

  loadTenantSubs() {
    this.store.dispatch(SubscriptionsActions.loadTenantSubscriptions({ force: true }));
  }

  openCreatePlanDialog() {
    this.createPlanForm.reset({
      name: '',
      priceMonthly: 0,
      priceYearly: 0,
      maxUsers: 1,
      maxLeadsPerMonth: 0,
      maxPackages: 0,
      featuresJson: '{\n  "LeadManagement": true,\n  "PackageManagement": true,\n  "BookingManagement": true,\n  "InvoiceGeneration": true,\n  "Reports": true,\n  "WhatsAppIntegration": true,\n  "RoleBasedAccess": true\n}',
      durationDays: 30
    });
    this.showCreatePlanDialog.set(true);
  }

  closeCreatePlanDialog() {
    this.showCreatePlanDialog.set(false);
  }

  submitCreatePlan() {
    if (this.createPlanForm.invalid) {
      this.createPlanForm.markAllAsTouched();
      this.toast.error('Validation Error', 'Please fill all required plan fields.');
      return;
    }

    const payload = this.createPlanForm.getRawValue();

    try {
      JSON.parse(payload.featuresJson || '{}');
    } catch {
      this.toast.error('Validation Error', 'Features JSON must be valid JSON.');
      return;
    }

    this.store.dispatch(SubscriptionsActions.createPlan({ payload }));
    this.closeCreatePlanDialog();
  }

  openEditPlanDialog(plan: any) {
    this.editingPlanId.set(plan.id);
    this.editPlanForm.reset({
      name: plan.name || '',
      priceMonthly: plan.priceMonthly ?? 0,
      priceYearly: plan.priceYearly ?? 0,
      maxUsers: plan.maxUsers ?? 1,
      maxLeadsPerMonth: plan.maxLeadsPerMonth ?? 0,
      maxPackages: plan.maxPackages ?? 0,
      featuresJson: JSON.stringify(plan.featuresJson || {}, null, 2),
      durationDays: plan.durationDays ?? 30
    });
    this.showEditPlanDialog.set(true);
  }

  closeEditPlanDialog() {
    this.showEditPlanDialog.set(false);
    this.editingPlanId.set(null);
  }

  submitEditPlan() {
    if (this.editPlanForm.invalid) {
      this.editPlanForm.markAllAsTouched();
      this.toast.error('Validation Error', 'Please fill all required plan fields.');
      return;
    }

    const planId = this.editingPlanId();
    if (!planId) {
      return;
    }

    const payload = this.editPlanForm.getRawValue();

    try {
      JSON.parse(payload.featuresJson || '{}');
    } catch {
      this.toast.error('Validation Error', 'Features JSON must be valid JSON.');
      return;
    }

    this.store.dispatch(SubscriptionsActions.updatePlan({ planId, payload }));
    this.closeEditPlanDialog();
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
    this.store.dispatch(SubscriptionsActions.togglePlanStatus({ planId: plan.id, planName: plan.name }));
  }

  openPlanDetails(plan: any) {
    this.selectedPlan.set(plan);
  }

  closePlanDetails() {
    this.selectedPlan.set(null);
  }

  planFeatures(plan: any): string[] {
    const raw = plan?.featureNames ?? plan?.features ?? plan?.planFeatures ?? plan?.featureList ?? plan?.benefits ?? plan?.featuresJson;

    if (Array.isArray(raw)) {
      return raw.map(item => typeof item === 'string' ? item : item?.name || item?.label || JSON.stringify(item)).filter(Boolean);
    }

    if (raw && typeof raw === 'object') {
      return Object.entries(raw)
        .filter(([, enabled]) => !!enabled)
        .map(([feature]) => feature);
    }

    if (typeof raw === 'string') {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return Object.entries(parsed as Record<string, unknown>)
            .filter(([, enabled]) => !!enabled)
            .map(([feature]) => feature);
        }
      } catch {
        return raw
          .split(/[\n,;|]+/)
          .map((item: string) => item.trim())
          .filter(Boolean);
      }
    }

    return [];
  }

  deletePlan(id: string) {
    this.pendingDeletePlanId.set(id);
    this.showDeletePlanDialog.set(true);
  }

  closeDeletePlanDialog() {
    this.showDeletePlanDialog.set(false);
    this.pendingDeletePlanId.set(null);
  }

  confirmDeletePlan() {
    const planId = this.pendingDeletePlanId();
    if (!planId) {
      return;
    }

    this.store.dispatch(SubscriptionsActions.deletePlan({ planId }));
    this.closeDeletePlanDialog();
  }

  cancelSub(tenantId: string) {
    if (confirm('Are you sure you want to cancel subscription?')) {
      this.store.dispatch(SubscriptionsActions.cancelTenantSubscription({ tenantId }));
    }
  }
}
