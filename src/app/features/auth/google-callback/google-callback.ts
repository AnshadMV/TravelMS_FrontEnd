import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../store/features/auth/actions';
import { selectAuthError, selectAuthLoading, selectIsAuthenticated } from '../../../store/features/auth/selectors';

@Component({
  selector: 'app-google-callback',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div class="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/70">
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <span *ngIf="loading(); else statusIcon" class="material-symbols-rounded animate-spin text-3xl">progress_activity</span>
          <ng-template #statusIcon>
            <span class="material-symbols-rounded text-3xl" [class.text-red-500]="hasError()">{{ hasError() ? 'error' : 'login' }}</span>
          </ng-template>
        </div>

        <div class="text-center">
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">{{ title() }}</h1>
          <p class="mt-3 text-sm leading-6 text-slate-500">{{ description() }}</p>
        </div>

        <div *ngIf="hasError()" class="mt-6 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {{ errorMessage() }}
        </div>

        <div class="mt-8 flex justify-center">
          <a *ngIf="hasError()" routerLink="/login" class="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
            Back to login
          </a>
        </div>
      </div>
    </div>
  `
})
export class GoogleCallback implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(Store);

  loading = this.store.selectSignal(selectAuthLoading);
  isAuthenticated = this.store.selectSignal(selectIsAuthenticated);
  storeError = this.store.selectSignal(selectAuthError);
  localError = signal<string | null>(null);

  errorMessage = computed(() => this.localError() || this.storeError());
  hasError = computed(() => !!this.errorMessage());
  title = computed(() => {
    if (this.loading()) return 'Signing you in with Google';
    if (this.hasError()) return 'Google sign-in could not be completed';
    return 'Sign-in completed';
  });

  description = computed(() => {
    if (this.loading()) return 'We are finishing the secure sign-in and loading your workspace.';
    if (this.hasError()) return 'The Google callback did not finish successfully. You can try again from the login page.';
    return 'Your session is ready. Redirecting to your workspace now.';
  });

  ngOnInit(): void {
    if (this.isAuthenticated()) {
      void this.router.navigate(['/dashboard']);
      return;
    }

    const code = this.route.snapshot.queryParamMap.get('code');
    const error = this.route.snapshot.queryParamMap.get('error');

    if (error) {
      this.localError.set(this.route.snapshot.queryParamMap.get('error_description') || 'Google sign-in was cancelled or denied.');
      return;
    }

    if (!code) {
      this.localError.set('Authorization code is missing from the Google callback URL.');
      return;
    }

    this.store.dispatch(AuthActions.clearError());
    this.store.dispatch(AuthActions.googleLogin({ code }));
  }
}
