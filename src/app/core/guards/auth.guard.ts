import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { combineLatest, filter, map, take } from 'rxjs';
import { AuthActions } from '../../store/features/auth/actions';
import { selectAuthInitialized, selectAuthLoading, selectAuthUser } from '../../store/features/auth/selectors';

export const authGuard: CanActivateFn = () => {
    const store = inject(Store);
    const router = inject(Router);

    const currentUser = store.selectSignal(selectAuthUser)();
    if (currentUser) {
        return true;
    }

    store.dispatch(AuthActions.loadProfile({ redirectToLogin: true, suppressError: true }));

    return combineLatest([
        store.select(selectAuthUser),
        store.select(selectAuthLoading),
        store.select(selectAuthInitialized)
    ]).pipe(
        filter(([, loading, initialized]) => initialized && !loading),
        take(1),
        map(([user]) => user ? true : router.createUrlTree(['/login']))
    );
};
