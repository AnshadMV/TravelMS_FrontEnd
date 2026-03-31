import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, map, of } from 'rxjs';

// Guard now relies on server session (cookies) instead of tokens in localStorage.
export const authGuard: CanActivateFn = () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // If profile already loaded, allow immediately.
    if (authService.currentUser()) {
        return true;
    }

    // Otherwise, attempt to load profile using existing cookies.
    return authService.loadProfile().pipe(
        map(() => true),
        catchError(() => {
            router.navigate(['/login']);
            return of(false);
        })
    );
};
