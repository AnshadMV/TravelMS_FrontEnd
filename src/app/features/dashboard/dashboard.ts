import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { forkJoin, map } from 'rxjs';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule],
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
    api = inject(ApiService);

    loading = signal(true);
    stats = signal<any[]>([
        { title: 'Total Tenants', value: null, icon: 'business', iconBg: 'bg-blue-50', iconColor: 'text-blue-600', bgColor: 'from-blue-600 to-indigo-600' },
        { title: 'Active Tenants', value: null, icon: 'factory', iconBg: 'bg-green-50', iconColor: 'text-green-600', bgColor: 'from-green-600 to-emerald-600' },
        { title: 'Platform Users', value: null, icon: 'group', iconBg: 'bg-purple-50', iconColor: 'text-purple-600', bgColor: 'from-purple-600 to-fuchsia-600' },
        { title: 'Subscription Plans', value: null, icon: 'local_offer', iconBg: 'bg-amber-50', iconColor: 'text-amber-600', bgColor: 'from-amber-600 to-orange-600' }
    ]);

    ngOnInit() {
        this.loadStats();
    }

    loadStats() {
        this.loading.set(true);

        // Using forkJoin gracefully handles the failure on unavailable API during design.
        forkJoin({
            tenants: this.api.get<any[]>('/api/platform/tenants/getAll'),
            users: this.api.get<any[]>('/api/platform/users/getAll'),
            plans: this.api.get<any[]>('/api/platform/plans/getAll')
        }).pipe(
            map(res => ({
                tenants: res.tenants?.data?.length || 0,
                activeTenants: (res.tenants?.data || []).filter((t: any) => t.isActive).length,
                users: res.users?.data?.length || 0,
                plans: res.plans?.data?.length || 0
            }))
        ).subscribe({
            next: (data) => {
                this.stats.update(s => {
                    s[0].value = data.tenants;
                    s[1].value = data.activeTenants;
                    s[2].value = data.users;
                    s[3].value = data.plans;
                    return [...s];
                });
                this.loading.set(false);
            },
            error: () => this.loading.set(false)
        });
    }
}
