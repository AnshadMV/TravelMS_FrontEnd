import { ApplicationConfig, APP_INITIALIZER, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { refreshInterceptor } from './core/interceptors/refresh.interceptor';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideState } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { filter, firstValueFrom, take } from 'rxjs';
import { Store } from '@ngrx/store';
import { authFeature } from './store/features/auth/reducer';
import { AuthEffects } from './store/features/auth/effects';
import { AuthActions } from './store/features/auth/actions';
import { selectAuthInitialized } from './store/features/auth/selectors';
import { tenantDashboardFeature } from './store/features/tenant-dashboard/reducer';
import { TenantDashboardEffects } from './store/features/tenant-dashboard/effects';
import { tenantsFeature } from './store/features/tenants/reducer';
import { TenantsEffects } from './store/features/tenants/effects';
import { subscriptionsFeature } from './store/features/subscriptions/reducer';
import { SubscriptionsEffects } from './store/features/subscriptions/effects';
import { usersFeature } from './store/features/users/reducer';
import { UsersEffects } from './store/features/users/effects';
import { permissionsFeature } from './store/features/permissions/reducer';
import { PermissionsEffects } from './store/features/permissions/effects';

export function initializeApp(store: Store) {
  return () => {
    store.dispatch(AuthActions.loadProfile({ suppressError: true }));

    return firstValueFrom(
      store.select(selectAuthInitialized).pipe(
        filter(Boolean),
        take(1)
      )
    );
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideStore(),
    provideState(authFeature),
    provideState(tenantDashboardFeature),
    provideState(tenantsFeature),
    provideState(subscriptionsFeature),
    provideState(usersFeature),
    provideState(permissionsFeature),
    provideEffects([
      AuthEffects,
      TenantDashboardEffects,
      TenantsEffects,
      SubscriptionsEffects,
      UsersEffects,
      PermissionsEffects
    ]),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, refreshInterceptor])
    ),
    ...(isDevMode()
      ? [provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() })]
      : []),
    {
      provide: APP_INITIALIZER,
      useFactory: initializeApp,
      deps: [Store],
      multi: true
    }
  ]
};
