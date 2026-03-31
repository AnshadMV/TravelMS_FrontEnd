import { Injectable, signal, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);

    currentUser = signal<any>(null);

    constructor() { }

    login(credentials: { email: string, password: string }): Observable<any> {
        // Backend now sets HttpOnly cookies; wait for the profile before continuing.
        return this.http.post<GeneralResponse>(
            `${environment.apiUrl}/api/auth/login`,
            credentials,
        ).pipe(
            switchMap(() => this.loadProfile())
        );
    }

    refresh(): Observable<any> {
        // Refresh token is now read from HttpOnly cookie on the server.
        return this.http.post<GeneralResponse>(
            `${environment.apiUrl}/api/auth/refresh`,
            {}
        );
    }

    logout() {
        // Server clears cookies; no body required.
        this.http.post<GeneralResponse>(
            `${environment.apiUrl}/api/auth/logout`,
            {}
        ).subscribe({
            next: () => this.clearAndRedirect(),
            error: () => this.clearAndRedirect()
        });
    }

    clearAndRedirect() {
        this.currentUser.set(null);
        this.router.navigate(['/login']);
    }

    loadProfile(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/auth/me`).pipe(
            tap(res => this.currentUser.set(res.data))
        );
    }

    getRoleNames(user: any = this.currentUser()): string[] {
        if (!user) return [];

        const rawRoles = [
            ...(Array.isArray(user.roles) ? user.roles : []),
            ...(Array.isArray(user.roleNames) ? user.roleNames : []),
            user.role,
            user.roleName,
            user.userType,
            user.accountType,
            user.userCategory,
            user.userRole,
            user.type,
            user.designation
        ].filter(Boolean);

        return rawRoles
            .map((role: any) => {
                if (typeof role === 'string') return role;
                return role?.name || role?.roleName || role?.type || role?.code || '';
            })
            .filter(Boolean)
            .map((role: string) => role.toLowerCase().replace(/[_\s-]+/g, ' ').trim());
    }

    hasPlatformRole(user: any = this.currentUser()): boolean {
        const roles = this.getRoleNames(user);
        return roles.some(role =>
            role.includes('platform') ||
            role.includes('super admin') ||
            role.includes('superadmin') ||
            role.includes('system admin') ||
            role.includes('support')
        );
    }

    hasTenantContext(user: any = this.currentUser()): boolean {
        if (!user) return false;

        const roles = this.getRoleNames(user);
        const tenantSignals = [
            user.tenantId,
            user.tenantCode,
            user.tenantName,
            user.tenant,
            user.organizationId,
            user.organizationName,
            user.companyId,
            user.companyName
        ].filter(Boolean);

        return roles.some(role => role.includes('tenant')) || tenantSignals.length > 0;
    }

    isTenantUser(user: any = this.currentUser()): boolean {
        if (!user) return false;
        return !this.hasPlatformRole(user) && this.hasTenantContext(user);
    }

    getDefaultRoute(user: any = this.currentUser()): string {
        if (this.isTenantUser(user)) {
            return '/tenant-dashboard';
        }

        return '/dashboard';
    }

    navigateToDefaultRoute(user: any = this.currentUser()) {
        this.router.navigate([this.getDefaultRoute(user)]);
    }
}

// Minimal type to match backend GeneralResponseDto<object>
interface GeneralResponse {
    statusCode: number;
    message: string;
    data?: any;
}
