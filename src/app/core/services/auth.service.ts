import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { getDefaultRoute, getRoleNames, hasPlatformRole, hasTenantContext, isTenantUser } from '../auth/auth.utils';

interface GoogleAuthUrlResponse {
    redirectUrl: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient);
    private router = inject(Router);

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

    getGoogleAuthUrl(): Observable<GoogleAuthUrlResponse> {
        return this.http.get<GoogleAuthUrlResponse>(
            `${environment.apiUrl}/api/auth/oauth/google`
        );
    }

    loginWithGoogle(code: string): Observable<any> {
        return this.http.get(
            `${environment.apiUrl}/api/auth/oauth/google/callback`,
            { params: { code } }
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

    logout(): Observable<GeneralResponse> {
        return this.http.post<GeneralResponse>(
            `${environment.apiUrl}/api/auth/logout`,
            {}
        );
    }

    clearAndRedirect() {
        this.router.navigate(['/login']);
    }

    loadProfile(): Observable<any> {
        return this.http.get<any>(`${environment.apiUrl}/api/auth/me`);
    }

    getRoleNames(user: any): string[] {
        return getRoleNames(user);
    }

    hasPlatformRole(user: any): boolean {
        return hasPlatformRole(user);
    }

    hasTenantContext(user: any): boolean {
        return hasTenantContext(user);
    }

    isTenantUser(user: any): boolean {
        return isTenantUser(user);
    }

    getDefaultRoute(user: any): string {
        return getDefaultRoute(user);
    }

    navigateToDefaultRoute(user: any) {
        this.router.navigate([this.getDefaultRoute(user)]);
    }
}

