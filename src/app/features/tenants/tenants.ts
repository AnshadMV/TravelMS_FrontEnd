import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { StatusBadge } from '../../shared/components/common/status-badge';
import { ToastService } from '../../shared/services/toast.service';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-tenants',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-white tracking-tight">Tenants</h1>
          <p class="text-slate-400 mt-1">Manage platform tenants</p>
        </div>
        <button (click)="openCreateModal()" class="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2">
          <span class="material-symbols-rounded">add</span> Create Tenant
        </button>
      </div>

      <!-- Tenants Table -->
      <div class="bg-navy-950 border border-navy-800 rounded-2xl overflow-hidden shadow-xl">
        <div class="p-4 border-b border-navy-800 flex justify-between items-center bg-navy-900/50">
          <div class="relative w-64">
            <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">search</span>
            <input type="text" placeholder="Search tenants..." 
                   class="w-full pl-10 pr-4 py-2 bg-navy-950 border-navy-800 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm text-slate-500">
          </div>
          <button (click)="loadTenants()" class="text-slate-400 hover:text-white transition-colors p-2 rounded hover:bg-navy-800">
            <span class="material-symbols-rounded text-lg">refresh</span>
          </button>
        </div>
        
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-navy-900/30 text-slate-400 text-xs uppercase tracking-wider border-b border-navy-800">
                <th class="px-6 py-4 font-medium">Tenant</th>
                <th class="px-6 py-4 font-medium">Status / Toggle</th>
                <th class="px-6 py-4 font-medium">Verification</th>
                <th class="px-6 py-4 font-medium">Subscription</th>
                <th class="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-navy-800 text-sm">
              <tr *ngIf="loading()">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded animate-spin text-3xl mb-2">refresh</span>
                  <p>Loading tenants data...</p>
                </td>
              </tr>
              <tr *ngIf="!loading() && tenants().length === 0">
                <td colspan="5" class="px-6 py-12 text-center text-slate-500">
                  <span class="material-symbols-rounded text-3xl mb-2 opacity-50">inbox</span>
                  <p>No tenants found.</p>
                </td>
              </tr>
              <tr *ngFor="let t of tenants(); let i = index" class="hover:bg-navy-900/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="font-medium text-black">{{t.name}}</div>
                  <div class="text-xs text-slate-500 mt-1 uppercase tracking-wider">{{t.code}}</div>
                  <div class="text-xs text-slate-400 mt-0.5">Created: {{t.createdOn | date:'mediumDate'}}</div>
                  <div class="text-xs text-slate-400 mt-0.5">createdBy: {{t.createdByEmail}}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex flex-col gap-2 items-start">
                    <select class="bg-navy-950 border border-navy-800 text-xs rounded px-2 py-1 text-slate-300 outline-none focus:border-blue-500"
                            [ngModel]="t.status" (ngModelChange)="changeStatus(t.id, $event === 'Active' ? 1 : $event === 'Suspended' ? 2 : 3)">
                      <option [ngValue]="'Active'">Active</option>
                      <option [ngValue]="'Suspended'">Suspended</option>
                      <option [ngValue]="'Inactive'">Inactive</option>
                    </select>
                    <label class="relative inline-flex items-center cursor-pointer mt-1">
                      <input type="checkbox" [checked]="t.isActive" (change)="toggleActive(t)" class="sr-only peer">
                      <div class="w-9 h-5 bg-navy-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500"></div>
                      <span class="ml-2 text-xs" [class.text-green-400]="t.isActive" [class.text-slate-400]="!t.isActive">{{ t.isActive ? 'Active' : 'Inactive' }}</span>
                    </label>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-1.5" [class.text-green-400]="t.isVerified" [class.text-red-400]="!t.isVerified">
                    <span class="material-symbols-rounded text-lg">{{t.isVerified ? 'check_circle' : 'cancel'}}</span>
                    <span class="text-xs font-medium">{{t.isVerified ? 'Verified' : 'Unverified'}}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-slate-300">{{t.subscription ? t.subscription.planName : 'No Plan'}}</div>
                  <div class="text-xs text-slate-500 mt-1" *ngIf="t.subscription && t.subscription.planEndOn">Ends: {{t.subscription.planEndOn | date:'shortDate'}}</div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex justify-end gap-2">
                    <button (click)="openViewModal(t)" class="w-8 h-8 rounded-lg bg-navy-800 text-blue-400 hover:bg-blue-500 text-sm material-symbols-rounded hover:text-white transition-all shadow hover:shadow-blue-500/20" title="View Detail">visibility</button>
                    <button class="w-8 h-8 rounded-lg bg-navy-800 text-purple-400 hover:bg-purple-500 text-sm material-symbols-rounded hover:text-white transition-all shadow" title="Assign Subscription" >card_membership</button>
                    <button class="w-8 h-8 rounded-lg bg-navy-800 text-teal-400 hover:bg-teal-500 text-sm material-symbols-rounded hover:text-white transition-all shadow hover:shadow-teal-500/20" title="View Roles">shield_person</button>
                    <button (click)="deleteTenant(t.id)" class="w-8 h-8 rounded-lg bg-navy-800 text-red-400 hover:bg-red-500 text-sm material-symbols-rounded hover:text-white transition-all shadow hover:shadow-red-500/20" title="Delete">delete</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="p-4 border-t border-navy-800 bg-navy-900/30 flex justify-between items-center text-sm text-slate-400">
          Showing {{tenants().length}} results.
        </div>
      </div>

      <!-- View Detail Modal -->
      <div *ngIf="selectedTenant()" class="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" (click)="closeViewModal()"></div>
        
        <!-- Modal Content -->
        <div class="relative bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <h2 class="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span class="material-symbols-rounded text-blue-500">domain</span>
              {{selectedTenant().name}} Details
            </h2>
            <button (click)="closeViewModal()" class="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-200 transition-colors">
              <span class="material-symbols-rounded">close</span>
            </button>
          </div>
          
          <div class="p-6 overflow-y-auto space-y-8 flex-1 custom-scrollbar">
            
            <!-- Basic Info Grid -->
            <div>
              <h3 class="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Basic Information</h3>
              <div class="grid grid-cols-2 gap-4 text-sm">
                <div><span class="text-gray-500 block text-xs mb-1">Tenant ID</span><span class="text-gray-700 font-mono text-xs bg-gray-100 px-2 py-1 rounded">{{selectedTenant().id}}</span></div>
                <div><span class="text-gray-500 block text-xs mb-1">Code</span><span class="text-gray-900 font-medium">{{selectedTenant().code}}</span></div>
                <div><span class="text-gray-500 block text-xs mb-1">Status</span>
                  <span class="px-2.5 py-1 rounded border text-xs font-semibold inline-block" 
                        [class.bg-green-100]="selectedTenant().status === 'Active'" [class.border-green-200]="selectedTenant().status === 'Active'" [class.text-green-700]="selectedTenant().status === 'Active'"
                        [class.bg-red-100]="selectedTenant().status === 'Inactive'" [class.border-red-200]="selectedTenant().status === 'Inactive'" [class.text-red-700]="selectedTenant().status === 'Inactive'"
                        [class.bg-amber-100]="selectedTenant().status === 'Suspended'" [class.border-amber-200]="selectedTenant().status === 'Suspended'" [class.text-amber-700]="selectedTenant().status === 'Suspended'">
                        {{selectedTenant().status}}
                  </span>
                </div>
                <div><span class="text-gray-500 block text-xs mb-1">Created On</span><span class="text-gray-800">{{selectedTenant().createdOn | date:'medium'}}</span></div>
                <div><span class="text-gray-500 block text-xs mb-1">Created By</span><span class="text-gray-800">{{selectedTenant().createdByEmail || 'N/A'}}</span></div>
                <div><span class="text-gray-500 block text-xs mb-1">Last Login At</span><span class="text-gray-800">{{selectedTenant().lastLoginAt ? (selectedTenant().lastLoginAt | date:'medium') : 'Never'}}</span></div>
              </div>
            </div>

            <!-- Subscription -->
            <div>
              <h3 class="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Subscription Details</h3>
              <div *ngIf="selectedTenant().subscription; else noSub" class="bg-gray-50 rounded-xl p-5 border border-gray-200 grid grid-cols-2 gap-4 text-sm shadow-sm">
                 <div><span class="text-gray-500 block text-xs mb-1">Plan Name</span><span class="text-blue-600 font-bold bg-blue-50 px-2.5 py-1 rounded border border-blue-100">{{selectedTenant().subscription.planName}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">Status</span><span class="text-gray-800 font-medium">{{selectedTenant().subscription.status}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">Start Date</span><span class="text-gray-800">{{selectedTenant().subscription.startDate | date:'mediumDate'}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">End Date</span><span class="text-gray-800">{{selectedTenant().subscription.planEndOn | date:'mediumDate'}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">Auto Renew</span><span class="text-gray-800">{{selectedTenant().subscription.autoRenew ? 'Yes' : 'No'}}</span></div>
              </div>
              <ng-template #noSub><div class="bg-gray-50 text-gray-500 text-sm p-4 rounded-xl border border-gray-200 text-center">No active subscription found.</div></ng-template>
            </div>

            <!-- Verification -->
            <div>
              <h3 class="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Verification Status</h3>
              <div *ngIf="selectedTenant().verification; else noVerif" class="bg-gray-50 rounded-xl p-5 border border-gray-200 grid grid-cols-2 gap-4 text-sm shadow-sm">
                 <div><span class="text-gray-500 block text-xs mb-1">Is Verified</span><span class="text-green-600 font-bold">{{selectedTenant().verification.isVerified ? 'Yes' : 'No'}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">Level</span><span class="text-gray-800">{{selectedTenant().verification.verificationLevel}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">Verified By</span><span class="text-gray-800">{{selectedTenant().verification.verifiedByEmail || 'N/A'}}</span></div>
                 <div><span class="text-gray-500 block text-xs mb-1">Verified On</span><span class="text-gray-800">{{selectedTenant().verification.verifiedOn | date:'medium'}}</span></div>
              </div>
              <ng-template #noVerif><div class="bg-gray-50 text-gray-500 text-sm p-4 rounded-xl border border-gray-200 text-center">Tenant is unverified.</div></ng-template>

              <!-- Verification Actions -->
              <div class="mt-4 p-5 border border-gray-200 rounded-xl bg-white shadow-sm flex flex-col gap-4" *ngIf="!selectedTenant().isVerified">
                <div class="flex items-center gap-4">
                  <button (click)="sendVerificationOtp(selectedTenant().id)" [disabled]="isSendingOtp()" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm flex items-center gap-2">
                    <span class="material-symbols-rounded text-lg" [class.animate-spin]="isSendingOtp()">{{ isSendingOtp() ? 'sync' : 'send' }}</span>
                    {{ isSendingOtp() ? 'Sending...' : 'Send Verification OTP' }}
                  </button>
                  <span class="text-xs text-gray-500 max-w-xs">Sends a One-Time Password to the tenant's admin email address.</span>
                </div>
                <div class="border-t border-gray-100 pt-4 flex flex-col gap-2">
                  <label class="text-sm font-semibold text-gray-700">Manual Verification</label>
                  <div class="flex items-center gap-3">
                    <input type="text" [ngModel]="verificationOtp()" (ngModelChange)="verificationOtp.set($event)" placeholder="Enter OTP received in email" class="px-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 w-64">
                    <button (click)="verifyTenantOtp()" [disabled]="isVerifyingOtp() || !verificationOtp()" class="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                      <span class="material-symbols-rounded text-lg" [class.animate-spin]="isVerifyingOtp()">{{ isVerifyingOtp() ? 'sync' : 'check_circle' }}</span>
                      {{ isVerifyingOtp() ? 'Verifying...' : 'Verify Tenant' }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Users -->
            <div>
              <h3 class="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 flex items-center justify-between">
                 Users ({{selectedTenant().users?.length || 0}})
              </h3>
              <div *ngIf="selectedTenant().users?.length; else noUsers" class="space-y-3">
                 <div *ngFor="let u of selectedTenant().users" class="bg-white p-4 border border-gray-200 rounded-xl shadow-sm hover:border-blue-200 transition-colors">
                   <div class="flex justify-between items-start mb-3 border-b border-gray-50 pb-3">
                     <div>
                       <div class="text-gray-900 font-bold">{{u.email}}</div>
                       <div class="text-xs text-blue-600 font-bold mt-1 uppercase tracking-widest">{{u.roleName}}</div>
                     </div>
                     <span class="text-xs px-2.5 py-1 font-semibold rounded border" [class.bg-green-50]="u.isActive" [class.border-green-200]="u.isActive" [class.text-green-700]="u.isActive" [class.bg-red-50]="!u.isActive" [class.border-red-200]="!u.isActive" [class.text-red-700]="!u.isActive">
                       {{u.isActive ? 'Active' : 'Inactive'}}
                     </span>
                   </div>
                   <div class="text-[11px] font-medium text-gray-500 mt-3 flex flex-wrap gap-1.5">
                     <span *ngFor="let p of u.permissions" class="bg-gray-50 text-gray-600 px-2 py-1 rounded border border-gray-200 shadow-sm">{{p}}</span>
                   </div>
                 </div>
              </div>
              <ng-template #noUsers><div class="bg-gray-50 text-gray-500 text-sm p-4 rounded-xl border border-gray-200 text-center shadow-sm">No users associated with this tenant.</div></ng-template>
            </div>

          </div>
        </div>
      </div>
      <!-- Create Tenant Modal -->
      <div *ngIf="showCreateModal()" class="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" (click)="closeCreateModal()"></div>
        
        <div class="relative bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div class="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <h2 class="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span class="material-symbols-rounded text-blue-600">add_business</span>
              Create New Tenant
            </h2>
            <button (click)="closeCreateModal()" class="text-gray-400 hover:text-gray-700 p-1.5 rounded-lg hover:bg-gray-200 transition-colors">
              <span class="material-symbols-rounded">close</span>
            </button>
          </div>
          
          <form [formGroup]="createForm" (ngSubmit)="submitCreate()" class="flex-1 flex flex-col overflow-hidden">
            <div class="p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
              
              <div class="grid grid-cols-2 gap-5 text-left">
                <!-- Name -->
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-sm font-semibold text-gray-700 mb-1">Company Name <span class="text-red-500">*</span></label>
                  <input type="text" formControlName="Name" placeholder="e.g. Agoda" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400">
                </div>

                <!-- Code -->
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-sm font-semibold text-gray-700 mb-1">Tenant Code <span class="text-red-500">*</span></label>
                  <input type="text" formControlName="Code" placeholder="e.g. AGODA_123" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400">
                </div>

                <!-- Admin Email -->
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-sm font-semibold text-gray-700 mb-1">Admin Email <span class="text-red-500">*</span></label>
                  <input type="email" formControlName="AdminEmail" placeholder="admin@agoda.com" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400">
                </div>

                <!-- Password -->
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-sm font-semibold text-gray-700 mb-1">Admin Password <span class="text-red-500">*</span></label>
                  <input type="password" formControlName="Password" placeholder="Minimum 4 characters" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900 placeholder-gray-400">
                </div>

                <!-- Plan -->
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-sm font-semibold text-gray-700 mb-1">Subscription Plan <span class="text-red-500">*</span></label>
                  <select formControlName="PlanId" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900 disabled:opacity-50">
                    <option value="" disabled selected>Select a plan...</option>
                    <option *ngFor="let plan of plans()" [value]="plan.id">{{plan.name}} - $ {{plan.priceMonthly}}/mo</option>
                  </select>
                </div>

                <!-- Status -->
                <div class="col-span-2 sm:col-span-1">
                  <label class="block text-sm font-semibold text-gray-700 mb-1">Initial Status</label>
                  <select formControlName="StatusId" class="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm text-gray-900">
                    <option [ngValue]="1">Active</option>
                    <option [ngValue]="2">Suspended</option>
                    <option [ngValue]="3">Inactive</option>
                  </select>
                </div>

                <!-- Is Active -->
                <div class="col-span-2 mt-2">
                   <label class="flex items-center gap-3 cursor-pointer p-4 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors">
                     <div class="relative">
                       <input type="checkbox" formControlName="IsActive" class="sr-only peer">
                       <div class="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                     </div>
                     <span class="text-sm font-semibold text-gray-800">Set as immediately active</span>
                   </label>
                </div>

              </div>
            </div>
            
            <div class="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 text-right">
              <button type="button" (click)="closeCreateModal()" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button type="submit" [disabled]="createLoading() || createForm.invalid" class="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
                <span *ngIf="createLoading()" class="material-symbols-rounded animate-spin text-sm">refresh</span>
                {{createLoading() ? 'Creating...' : 'Create Tenant'}}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class Tenants implements OnInit {
  api = inject(ApiService);
  toast = inject(ToastService);
  fb = inject(FormBuilder);
  
  loading = signal(false);
  tenants = signal<any[]>([]);
  selectedTenant = signal<any>(null);

  showCreateModal = signal(false);
  createLoading = signal(false);
  plans = signal<any[]>([]);

  isSendingOtp = signal(false);
  isVerifyingOtp = signal(false);
  verificationOtp = signal('');

  createForm: FormGroup = this.fb.group({
    Name: ['', Validators.required],
    Code: ['', Validators.required],
    StatusId: [1, Validators.required],
    AdminEmail: ['', [Validators.required, Validators.email]],
    Password: ['', [Validators.required]],
    PlanId: ['', Validators.required],
    IsActive: [true]
  });

  ngOnInit() {
    this.loadTenants();
    this.loadPlans();
  }

  loadPlans() {
    this.api.get<any[]>('/api/platform/plans/getAll').subscribe({
      next: (res) => this.plans.set(res.data || []),
      error: (err) => console.error('Failed to load plans:', err)
    });
  }

  loadTenants() {
    this.loading.set(true);
    this.api.get<any[]>('/api/platform/tenants/getAll').subscribe({
      next: (res) => {
        this.tenants.set(res.data || []);
        this.loading.set(false);
      },
      error: (err) => {
        this.toast.error('Failed to load tenants', err.error?.message);
        this.loading.set(false);
      }
    });
  }

  toggleActive(tenant: any) {
    this.api.put(`/api/platform/tenants/${tenant.id}/toggle-active`, {}).subscribe({
      next: () => {
        this.toast.success('Success', 'Tenant active status toggled.');
        this.loadTenants();
      },
      error: (err) => this.toast.error('Error', err.error?.message || 'Failed to toggle status.')
    });
  }

  changeStatus(id: string, statusId: number) {
    this.api.put(`/api/platform/tenants/${id}/status`, { statusId }).subscribe({
      next: () => {
        this.toast.success('Success', 'Tenant status updated.');
        this.loadTenants();
      },
      error: (err) => this.toast.error('Error', err.error?.message)
    });
  }

  deleteTenant(id: string) {
    if (confirm('Are you sure you want to delete this tenant?')) {
      this.api.delete(`/api/platform/tenants/${id}/delete`).subscribe({
        next: () => {
          this.toast.success('Success', 'Tenant deleted.');
          this.loadTenants();
        },
        error: (err) => this.toast.error('Error', err.error?.message)
      });
    }
  }

  openCreateModal() {
    this.createForm.reset({
      StatusId: 1,
      IsActive: true,
      Name: '', Code: '', AdminEmail: '', Password: '', PlanId: ''
    });
    this.showCreateModal.set(true);
  }

  closeCreateModal() {
    this.showCreateModal.set(false);
  }

  submitCreate() {
    if (this.createForm.invalid) {
      this.toast.error('Validation Error', 'Please fill all required fields correctly.');
      Object.keys(this.createForm.controls).forEach(key => {
        this.createForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.createLoading.set(true);
    const formValues = this.createForm.value;
    
    // Create multipart/form-data
    const formData = new FormData();
    formData.append('Name', formValues.Name);
    formData.append('Code', formValues.Code);
    formData.append('StatusId', formValues.StatusId.toString());
    formData.append('AdminEmail', formValues.AdminEmail);
    formData.append('Password', formValues.Password);
    formData.append('PlanId', formValues.PlanId);
    formData.append('IsActive', formValues.IsActive ? '1' : '0');

    this.api.post('/api/platform/tenants/create', formData).subscribe({
      next: (res: any) => {
        this.toast.success('Success', res.message || 'Tenant created successfully');
        this.closeCreateModal();
        this.loadTenants();
        this.createLoading.set(false);
      },
      error: (err) => {
        this.toast.error('Error', err.error?.message || 'Failed to create tenant');
        this.createLoading.set(false);
      }
    });
  }

  openViewModal(tenant: any) {
    this.selectedTenant.set(tenant);
    this.verificationOtp.set('');
  }

  closeViewModal() {
    this.selectedTenant.set(null);
    this.verificationOtp.set('');
  }

  sendVerificationOtp(tenantId: string) {
    this.isSendingOtp.set(true);
    this.api.post(`/api/platform/tenants/${tenantId}/send-verification-otp`, {}).subscribe({
      next: (res: any) => {
        this.toast.success('Success', res.message || 'OTP sent successfully.');
        this.isSendingOtp.set(false);
      },
      error: (err) => {
        this.toast.error('Error', err.error?.message || 'Failed to send OTP.');
        this.isSendingOtp.set(false);
      }
    });
  }

  verifyTenantOtp() {
    const otp = this.verificationOtp();
    if (!otp) return;
    this.isVerifyingOtp.set(true);
    this.api.post(`/api/tenant/email/verify-otp`, { otp }).subscribe({
      next: (res: any) => {
        this.toast.success('Success', res.message || 'Tenant verified successfully.');
        this.isVerifyingOtp.set(false);
        this.verificationOtp.set('');
        this.loadTenants();
        this.closeViewModal();
      },
      error: (err) => {
        this.toast.error('Error', err.error?.message || 'Failed to verify OTP.');
        this.isVerifyingOtp.set(false);
      }
    });
  }
}
