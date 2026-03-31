const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function write(p, content) {
    const full = path.join(srcDir, p);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content.trim() + '\n');
}

// 1. Environments
write('environments/environment.ts', `
export const environment = {
  apiUrl: 'https://localhost:7046'
};
`);

// 2. Core - API Service
write('app/core/services/api.service.ts', `
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  get<T>(endpoint: string, params?: HttpParams | { [param: string]: string | string[] } | any): Observable<ApiResponse<T>> {
    return this.http.get<ApiResponse<T>>(\`\${environment.apiUrl}\${endpoint}\`, { params });
  }

  post<T>(endpoint: string, body: any): Observable<ApiResponse<T>> {
    return this.http.post<ApiResponse<T>>(\`\${environment.apiUrl}\${endpoint}\`, body);
  }

  put<T>(endpoint: string, body: any): Observable<ApiResponse<T>> {
    return this.http.put<ApiResponse<T>>(\`\${environment.apiUrl}\${endpoint}\`, body);
  }

  patch<T>(endpoint: string, body: any): Observable<ApiResponse<T>> {
    return this.http.patch<ApiResponse<T>>(\`\${environment.apiUrl}\${endpoint}\`, body);
  }

  delete<T>(endpoint: string, body?: any): Observable<ApiResponse<T>> {
    return this.http.delete<ApiResponse<T>>(\`\${environment.apiUrl}\${endpoint}\`, { body });
  }
}
`);

// 3. Core - Auth Service
write('app/core/services/auth.service.ts', `
import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  accessToken = signal<string | null>(null);
  currentUser = signal<any>(null);

  constructor() {}

  login(credentials: { email: string, password: string }): Observable<any> {
    return this.http.post<any>(\`\${environment.apiUrl}/api/auth/login\`, credentials).pipe(
      tap(res => {
        this.setTokens(res.data.accessToken, res.data.refreshToken);
        this.loadProfile().subscribe();
      })
    );
  }

  refresh(): Observable<any> {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<any>(\`\${environment.apiUrl}/api/auth/refresh\`, { refreshToken }).pipe(
      tap(res => {
        this.setTokens(res.data.accessToken, res.data.refreshToken);
      })
    );
  }

  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      this.http.post(\`\${environment.apiUrl}/api/auth/logout\`, { refreshToken }).subscribe({
        next: () => this.clearAndRedirect(),
        error: () => this.clearAndRedirect()
      });
    } else {
      this.clearAndRedirect();
    }
  }

  clearAndRedirect() {
    this.accessToken.set(null);
    this.currentUser.set(null);
    localStorage.removeItem('refreshToken');
    this.router.navigate(['/login']);
  }

  loadProfile(): Observable<any> {
    // Uses interceptor so accessToken handles bearer
    return this.http.get<any>(\`\${environment.apiUrl}/api/auth/me\`).pipe(
      tap(res => this.currentUser.set(res.data))
    );
  }

  setTokens(access: string, refresh: string) {
    this.accessToken.set(access);
    localStorage.setItem('refreshToken', refresh);
  }
}
`);

// 4. Interceptors
write('app/core/interceptors/auth.interceptor.ts', `
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.accessToken();

  if (token && !req.url.includes('/api/auth/login') && !req.url.includes('/api/auth/refresh')) {
    req = req.clone({
      setHeaders: {
        Authorization: \`Bearer \${token}\`
      }
    });
  }
  return next(req);
};
`);

write('app/core/interceptors/refresh.interceptor.ts', `
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, filter, switchMap, take, throwError, BehaviorSubject } from 'rxjs';

let isRefreshing = false;
let refreshTokenSubject = new BehaviorSubject<any>(null);

export const refreshInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/login') && !req.url.includes('/auth/refresh')) {
        return handle401Error(req, next, authService);
      }
      return throwError(() => error);
    })
  );
};

function handle401Error(request: any, next: any, authService: AuthService) {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshTokenSubject.next(null);

    return authService.refresh().pipe(
      switchMap((tokenResponse: any) => {
        isRefreshing = false;
        refreshTokenSubject.next(tokenResponse.data.accessToken);
        return next(request.clone({
          setHeaders: { Authorization: \`Bearer \${tokenResponse.data.accessToken}\` }
        }));
      }),
      catchError((err) => {
        isRefreshing = false;
        authService.clearAndRedirect();
        return throwError(() => err);
      })
    );
  } else {
    return refreshTokenSubject.pipe(
      filter(token => token != null),
      take(1),
      switchMap(jwt => {
        return next(request.clone({
          setHeaders: { Authorization: \`Bearer \${jwt}\` }
        }));
      })
    );
  }
}
`);

write('app/core/guards/auth.guard.ts', `
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.accessToken() || localStorage.getItem('refreshToken')) {
    return true;
  }
  
  router.navigate(['/login']);
  return false;
};
`);

// 5. Config
write('app/app.config.ts', `
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { refreshInterceptor } from './core/interceptors/refresh.interceptor';
import { provideAnimations } from '@angular/platform-browser/animations';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([authInterceptor, refreshInterceptor])
    ),
    provideAnimations()
  ]
};
`);

// 6. Routes
write('app/app.routes.ts', `
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { Layout } from './shared/components/layout/layout';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login/login').then(m => m.Login) },
  {
    path: '', 
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'tenants', loadComponent: () => import('./features/tenants/tenants').then(m => m.Tenants) },
      { path: 'subscriptions', loadComponent: () => import('./features/subscriptions/subscriptions').then(m => m.Subscriptions) },
      { path: 'platform-users', loadComponent: () => import('./features/platform-users/platform-users').then(m => m.PlatformUsers) },
      { path: 'permissions', loadComponent: () => import('./features/permissions/permissions').then(m => m.Permissions) },
      { path: 'tenants/:id/roles', loadComponent: () => import('./features/role-permissions/role-permissions').then(m => m.RolePermissions) },
      { path: 'default-permissions', loadComponent: () => import('./features/default-permissions/default-permissions').then(m => m.DefaultPermissions) },
      { path: 'audit-logs', loadComponent: () => import('./features/audit-logs/audit-logs').then(m => m.AuditLogs) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
`);

// 7. Shared components placeholder and common layout parts
write('app/shared/components/layout/layout.ts', `
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './sidebar';
import { Topbar } from './topbar';
import { Toast } from '../toast/toast';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, Sidebar, Topbar, Toast],
  template: \`
    <div class="min-h-screen bg-navy-900 text-white flex overflow-hidden">
      <!-- Sidebar -->
      <app-sidebar class="w-64 flex-shrink-0 border-r border-navy-800 bg-navy-950"></app-sidebar>
      
      <div class="flex-1 flex flex-col h-screen overflow-hidden">
        <!-- Topbar -->
        <app-topbar class="h-16 border-b border-navy-800 bg-navy-950"></app-topbar>
        
        <!-- Main Content -->
        <main class="flex-1 overflow-x-hidden overflow-y-auto bg-navy-900 p-6 relative">
          <router-outlet></router-outlet>
        </main>
      </div>
      
      <!-- Toast Container -->
      <app-toast></app-toast>
    </div>
  \`
})
export class Layout {}
`);

write('app/shared/components/layout/sidebar.ts', `
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: \`
    <div class="h-full flex flex-col p-4">
      <div class="flex items-center gap-3 px-2 mb-8 mt-2">
        <div class="w-8 h-8 rounded bg-blue-500 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/30">
          S
        </div>
        <span class="font-bold text-xl tracking-wide text-white">SuperAdmin</span>
      </div>
      
      <nav class="flex-1 space-y-1">
        @for (item of menuItems; track item.path) {
          <a [routerLink]="item.path" 
             routerLinkActive="bg-blue-500/10 text-blue-400 border-r-2 border-blue-500 font-medium"
             class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-navy-800 hover:text-slate-200 transition-all duration-200">
            <span class="text-lg material-symbols-rounded">\\{\\{ item.icon \\}\\}</span>
            <span class="text-sm">\\{\\{ item.label \\}\\}</span>
          </a>
        }
      </nav>
    </div>
  \`
})
export class Sidebar {
  menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'space_dashboard' },
    { path: '/tenants', label: 'Tenants', icon: 'business' },
    { path: '/subscriptions', label: 'Subscriptions', icon: 'card_membership' },
    { path: '/platform-users', label: 'Platform Users', icon: 'admin_panel_settings' },
    { path: '/permissions', label: 'Permissions', icon: 'key' },
    { path: '/default-permissions', label: 'Default Roles', icon: 'shield' },
    { path: '/audit-logs', label: 'Audit Logs', icon: 'history' }
  ];
}
`);

write('app/shared/components/layout/topbar.ts', `
import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  template: \`
    <header class="h-full flex items-center justify-between px-6">
      <div class="text-slate-400 font-medium flex items-center gap-2">
        <span class="material-symbols-rounded text-xl">admin_panel_settings</span> Platform Administration
      </div>
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-3">
          <div class="text-right hidden md:block">
            <div class="text-sm font-medium text-white">\\{\\{ currentUser()?.email \\}\\}</div>
            <div class="text-xs text-slate-400">Platform Admin</div>
          </div>
          <div class="w-9 h-9 rounded-full bg-navy-700 flex items-center justify-center font-bold text-blue-400 shadow-inner">
            \\{\\{ (currentUser()?.email?.charAt(0) || 'A') | uppercase \\}\\}
          </div>
        </div>
        <div class="w-px h-6 bg-navy-800"></div>
        <button (click)="logout()" class="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2 text-sm font-medium">
          <span class="material-symbols-rounded text-lg">logout</span> Logout
        </button>
      </div>
    </header>
  \`
})
export class Topbar {
  auth = inject(AuthService);
  currentUser = this.auth.currentUser;
  
  logout() {
    this.auth.logout();
  }
}
`);

// 8. Shared Utilities
write('app/shared/services/toast.service.ts', `
import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<ToastMessage[]>([]);
  private counter = 0;

  show(type: ToastMessage['type'], title: string, message?: string) {
    const id = this.counter++;
    this.toasts.update(t => [...t, { id, type, title, message }]);
    setTimeout(() => this.remove(id), 5000);
  }

  success(title: string, message?: string) { this.show('success', title, message); }
  error(title: string, message?: string) { this.show('error', title, message); }
  warning(title: string, message?: string) { this.show('warning', title, message); }
  info(title: string, message?: string) { this.show('info', title, message); }

  remove(id: number) {
    this.toasts.update(t => t.filter(toast => toast.id !== id));
  }
}
`);

write('app/shared/components/toast/toast.ts', `
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('toastAnim', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 }),
        animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateX(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('200ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateX(100%)', opacity: 0 }))
      ])
    ])
  ],
  template: \`
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      @for (toast of toastService.toasts(); track toast.id) {
        <div [@toastAnim] class="rounded-lg shadow-lg border p-4 flex gap-3 backdrop-blur-md items-start"
             [ngClass]="{
               'bg-green-500/10 border-green-500/20 text-green-400': toast.type === 'success',
               'bg-red-500/10 border-red-500/20 text-red-400': toast.type === 'error',
               'bg-amber-500/10 border-amber-500/20 text-amber-400': toast.type === 'warning',
               'bg-blue-500/10 border-blue-500/20 text-blue-400': toast.type === 'info'
             }">
          <span class="material-symbols-rounded text-xl mt-0.5">
            \\{\\{ toast.type === 'success' ? 'check_circle' : 
               toast.type === 'error' ? 'error' : 
               toast.type === 'warning' ? 'warning' : 'info' \\}\\}
          </span>
          <div class="flex-1">
            <h4 class="font-semibold text-sm">\\{\\{ toast.title \\}\\}</h4>
            @if (toast.message) {
              <p class="text-xs opacity-80 mt-1 leading-relaxed">\\{\\{ toast.message \\}\\}</p>
            }
          </div>
          <button (click)="toastService.remove(toast.id)" class="opacity-50 hover:opacity-100 transition-opacity">
            <span class="material-symbols-rounded text-lg">close</span>
          </button>
        </div>
      }
    </div>
  \`
})
export class Toast {
  toastService = inject(ToastService);
}
`);

console.log("Written base scripts. More inside.");
