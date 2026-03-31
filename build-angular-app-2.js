const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function write(p, content) {
    const full = path.join(srcDir, p);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content.trim() + '\n');
}

// Common generic UI components
write('app/shared/components/common/status-badge.ts', `
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: \`
    <span class="px-2.5 py-1 text-xs font-semibold tracking-wide rounded-full"
          [class.bg-green-500/10]="status === 'Active' || status === 'Success' || status === 'GET'"
          [class.text-green-500]="status === 'Active' || status === 'Success' || status === 'GET'"
          [class.bg-amber-500/10]="status === 'Suspended' || status === 'PUT'"
          [class.text-amber-500]="status === 'Suspended' || status === 'PUT'"
          [class.bg-red-500/10]="status === 'Failed' || status === 'DELETE'"
          [class.text-red-500]="status === 'Failed' || status === 'DELETE'"
          [class.bg-slate-500/10]="status === 'Inactive' || status === 'Unknown'"
          [class.text-slate-400]="status === 'Inactive' || status === 'Unknown'"
          [class.bg-blue-500/10]="status === 'POST'"
          [class.text-blue-500]="status === 'POST'"
          [class.bg-purple-500/10]="status === 'PATCH'"
          [class.text-purple-500]="status === 'PATCH'">
      \\{\\{ status \\}\\}
    </span>
  \`
})
export class StatusBadge {
  @Input() status: string = 'Unknown';
}
`);

// 9. Login Page
write('app/features/auth/login/login.ts', `
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: \`
    <div class="min-h-screen flex items-center justify-center bg-navy-950 px-4">
      <div class="max-w-md w-full backdrop-blur-sm bg-navy-900/80 p-8 rounded-2xl shadow-2xl border border-navy-800 relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 mx-auto mb-4">
            <span class="material-symbols-rounded text-white text-3xl">admin_panel_settings</span>
          </div>
          <h2 class="text-2xl font-bold tracking-wide text-white">SuperAdmin</h2>
          <p class="text-sm text-slate-400 mt-2">Sign in to manage the platform</p>
        </div>
        
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
          @if (errorMsg) {
            <div class="p-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-sm text-center">
              \\{\\{ errorMsg \\}\\}
            </div>
          }
          
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5 focus-within:text-blue-400 transition-colors">Email Address</label>
            <div class="relative">
              <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">mail</span>
              <input type="email" formControlName="email" 
                     class="w-full pl-10 pr-4 py-2.5 bg-navy-800 border-navy-700 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200" 
                     placeholder="admin@platform.com" />
            </div>
          </div>
          
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-sm font-medium text-slate-300">Password</label>
            </div>
            <div class="relative">
              <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">lock</span>
              <input type="password" formControlName="password" 
                     class="w-full pl-10 pr-4 py-2.5 bg-navy-800 border-navy-700 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200" 
                     placeholder="••••••••" />
            </div>
          </div>
          
          <button type="submit" [disabled]="form.invalid || loading" 
                  class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-navy-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            @if (loading) {
              <span class="material-symbols-rounded animate-spin">progress_activity</span>
            } @else {
              Sign In
            }
          </button>
        </form>
      </div>
    </div>
  \`
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  loading = false;
  errorMsg = '';

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMsg = '';
    
    this.auth.login(this.form.value as any).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Login failed. Invalid credentials.';
      }
    });
  }
}
`);

// 10. Dashboard
write('app/features/dashboard/dashboard.ts', `
import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { forkJoin, map } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: \`
    <div class="auto-cols-fr max-w-7xl mx-auto space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-bold text-white tracking-tight">Platform Overview</h1>
        <button (click)="loadStats()" class="bg-navy-800 hover:bg-navy-700 text-slate-300 p-2 rounded-lg transition text-sm flex gap-2 items-center">
          <span class="material-symbols-rounded animate-spin text-sm" *ngIf="loading()">progress_activity</span>
          <span class="material-symbols-rounded text-sm" *ngIf="!loading()">refresh</span> Refresh
        </button>
      </div>

      <!-- Stat Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (stat of stats(); track stat.title) {
          <div class="bg-navy-950 p-6 rounded-2xl border border-navy-800 shadow-xl relative overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-300" [ngClass]="stat.bgColor"></div>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-sm font-medium text-slate-400">\\{\\{ stat.title \\}\\}</h3>
              <div class="p-2 rounded-xl" [ngClass]="stat.iconBg">
                <span class="material-symbols-rounded text-xl" [ngClass]="stat.iconColor">\\{\\{ stat.icon \\}\\}</span>
              </div>
            </div>
            <div class="text-3xl font-bold text-white">\\{\\{ stat.value !== null ? stat.value : '-' \\}\\}</div>
          </div>
        }
      </div>
      
      <!-- Recent Data Info Panels -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <!-- Recent Tenants -->
        <div class="bg-navy-950 rounded-2xl border border-navy-800 overflow-hidden shadow-xl">
           <div class="p-5 border-b border-navy-800 flex justify-between items-center">
             <h2 class="text-lg font-semibold text-white flex gap-2 items-center">
               <span class="material-symbols-rounded text-blue-400">business</span> Recent Tenants
             </h2>
           </div>
           <div class="p-6 text-center text-slate-500 py-12">
             <span class="material-symbols-rounded text-4xl mb-2 opacity-50">analytics</span>
             <p>Select Tenants page to view</p>
           </div>
        </div>
        
        <!-- Recent Audit Logs -->
        <div class="bg-navy-950 rounded-2xl border border-navy-800 overflow-hidden shadow-xl">
           <div class="p-5 border-b border-navy-800 flex justify-between items-center">
             <h2 class="text-lg font-semibold text-white flex gap-2 items-center">
               <span class="material-symbols-rounded text-amber-400">history</span> Action Logs
             </h2>
           </div>
           <div class="p-6 text-center text-slate-500 py-12">
             <span class="material-symbols-rounded text-4xl mb-2 opacity-50">data_exploration</span>
             <p>Access Audit Logs for history</p>
           </div>
        </div>
      </div>
    </div>
  \`
})
export class Dashboard implements OnInit {
  api = inject(ApiService);
  
  loading = signal(true);
  stats = signal<any[]>([
    { title: 'Total Tenants', value: null, icon: 'business', iconBg: 'bg-blue-500/10', iconColor: 'text-blue-500', bgColor: 'from-blue-600 to-indigo-600' },
    { title: 'Active Tenants', value: null, icon: 'factory', iconBg: 'bg-green-500/10', iconColor: 'text-green-500', bgColor: 'from-green-600 to-emerald-600' },
    { title: 'Platform Users', value: null, icon: 'group', iconBg: 'bg-purple-500/10', iconColor: 'text-purple-500', bgColor: 'from-purple-600 to-fuchsia-600' },
    { title: 'Subscription Plans', value: null, icon: 'local_offer', iconBg: 'bg-amber-500/10', iconColor: 'text-amber-500', bgColor: 'from-amber-600 to-orange-600' }
  ]);

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.loading.set(true);
    
    // Simulate endpoints fetching to construct counts for dashboard.
    forkJoin({
      tenants: this.api.get<any[]>('/api/platform/tenants/getAll'),
      users: this.api.get<any[]>('/api/platform/users/getAll'),
      plans: this.api.get<any[]>('/api/platform/plans/getAll')
    }).pipe(
      map(res => ({
        tenants: res.tenants.data.length,
        activeTenants: res.tenants.data.filter(t => t.isActive).length,
        users: res.users.data.length,
        plans: res.plans.data.length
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
`);
`);
