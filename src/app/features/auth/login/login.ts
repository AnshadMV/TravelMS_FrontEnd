import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-navy-950 px-4">
      <div class="max-w-md w-full backdrop-blur-sm bg-navy-900/80 p-8 rounded-2xl shadow-2xl border border-navy-800 relative overflow-hidden">
        <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        
        <div class="text-center mb-8">
          <div class="w-16 h-16 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 mx-auto mb-4">
            <span class="material-symbols-rounded text-white text-3xl">admin_panel_settings</span>
          </div>
          <h2 class="text-2xl font-bold tracking-wide text-white">TravelMS</h2>
          <p class="text-sm text-slate-400 mt-2">Sign in to continue to your workspace</p>
        </div>
        
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
          <div *ngIf="errorMsg" class="p-4 bg-red-500/10 text-red-500 border border-red-500/20 rounded-lg text-sm text-center">
            {{ errorMsg }}
          </div>
          
          <div>
            <label class="block text-sm font-medium text-slate-300 mb-1.5 focus-within:text-blue-400 transition-colors">Email Address</label>
            <div class="relative">
              <span class="material-symbols-rounded absolute left-3 w-5 h-5 flex items-center justify-center text-slate-400 top-1/2 -translate-y-1/2 text-xl">mail</span>
              <input type="email" formControlName="email" 
                     class="w-full pl-10 pr-4 py-2.5 bg-navy-800 border-navy-700 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-slate-200" 
                     placeholder="name@company.com" />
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
                     placeholder="********" />
            </div>
          </div>
          
          <button type="submit" [disabled]="form.invalid || loading" 
                  class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-navy-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <span *ngIf="loading" class="material-symbols-rounded animate-spin">progress_activity</span>
            <span *ngIf="!loading">Sign In</span>
          </button>
        </form>
      </div>
    </div>
  `
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    if (this.auth.currentUser()) {
      this.router.navigate([this.auth.getDefaultRoute()]);
    }
  }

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
        const user = this.auth.currentUser();
        this.router.navigate([this.auth.getDefaultRoute(user)]);
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Login failed. Invalid credentials.';
      }
    });
  }
}
