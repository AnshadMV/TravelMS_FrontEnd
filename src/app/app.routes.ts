import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { Layout } from './shared/components/layout/layout';

export const routes: Routes = [
    { path: 'login', loadComponent: () => import('./features/auth/login/login').then(m => m.Login) },
    { path: 'auth/google/callback', loadComponent: () => import('./features/auth/google-callback/google-callback').then(m => m.GoogleCallback) },
    {
        path: 'tenant-dashboard',
        loadComponent: () => import('./features/tenant-dashboard/tenant-dashboard-layout').then(m => m.TenantDashboardLayout),
        canActivate: [authGuard],
        children: [
            { path: '', loadComponent: () => import('./features/tenant-dashboard/tenant-dashboard').then(m => m.TenantDashboard) },
            { path: 'staff-workspace', loadComponent: () => import('./features/tenant-dashboard/tenant-staff-page').then(m => m.TenantStaffPage) },
            { path: 'verification-center', loadComponent: () => import('./features/tenant-dashboard/tenant-verification-page').then(m => m.TenantVerificationPage) },
            { path: 'permission-summary', loadComponent: () => import('./features/tenant-dashboard/tenant-permission-page').then(m => m.TenantPermissionPage) },
            { path: 'settings', loadComponent: () => import('./features/tenant-dashboard/tenant-settings-page').then(m => m.TenantSettingsPage) },
            { path: '**', redirectTo: '' }
        ]
    },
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
