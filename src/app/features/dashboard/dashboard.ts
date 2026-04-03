import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { TenantsActions } from '../../store/features/tenants/actions';
import { selectAllTenants, selectTenantsLoading } from '../../store/features/tenants/selectors';
import { UsersActions } from '../../store/features/users/actions';
import { selectAllUsers, selectUsersLoading } from '../../store/features/users/selectors';
import { SubscriptionsActions } from '../../store/features/subscriptions/actions';
import { selectAllPlans, selectPlansLoading } from '../../store/features/subscriptions/selectors';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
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
}
