import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { AuthActions } from '../../../store/features/auth/actions';
import { selectAuthError, selectAuthLoading, selectDefaultRoute, selectIsAuthenticated } from '../../../store/features/auth/selectors';

const REMEMBERED_EMAIL_KEY = 'travelms.rememberedEmail';

type BrowserCredential = {
  id?: string;
  password?: string;
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="login-container min-h-screen w-full flex bg-slate-50 relative overflow-hidden font-sans">
      <div class="hidden lg:flex w-1/2 relative p-12 items-center justify-center overflow-hidden bg-indigo-950">
        <div class="absolute inset-0 w-full h-full overflow-hidden">
          <div class="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-indigo-600/30 blur-[100px] animate-pulse-slow"></div>
          <div class="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-600/20 blur-[120px] animate-blob"></div>
          <div class="absolute top-[20%] right-[10%] w-[30vw] h-[30vw] rounded-full bg-purple-400/20 blur-[80px] animate-blob animation-delay-2000"></div>
        </div>
        
        <div class="relative z-10 w-full max-w-lg text-white">
          <div class="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-8 shadow-2xl">
            <span class="material-symbols-rounded text-blue-400">flight_takeoff</span>
            <span class="text-sm font-medium tracking-wide text-slate-200">TravelMS Enterprise</span>
          </div>
          <h1 class="text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 leading-[1.1]">Elevate your <br/><span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-300">business travel</span> experience.</h1>
          <p class="text-lg text-indigo-200/80 mb-12 max-w-md leading-relaxed font-light">Streamline bookings, manage corporate policies, and track expenses effortlessly with our next-generation platform.</p>
          
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/5 border border-white/10 p-5 rounded-2xl backdrop-blur-sm w-max shadow-xl">
            <div class="flex -space-x-3">
              <div class="w-10 h-10 rounded-full border-2 border-indigo-950 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-xs font-bold shadow-lg">AM</div>
              <div class="w-10 h-10 rounded-full border-2 border-indigo-950 bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-xs font-bold shadow-lg">JD</div>
              <div class="w-10 h-10 rounded-full border-2 border-indigo-950 bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center text-xs font-bold shadow-lg">SK</div>
            </div>
            <div class="text-sm">
              <div class="font-semibold text-white">Trusted by teams</div>
              <div class="text-indigo-200/80 text-xs mt-0.5">Over 10,000+ happy users globally</div>
            </div>
          </div>
        </div>
        <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')] opacity-20 mix-blend-overlay pointer-events-none"></div>
      </div>
    
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative z-10 bg-white">
        <div class="flex lg:hidden absolute top-0 left-0 w-full h-full overflow-hidden z-[-1] bg-slate-50">
          <div class="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-blue-100/50 blur-[80px]"></div>
          <div class="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-100/40 blur-[80px]"></div>
        </div>
    
        <div class="w-full max-w-md">
          <div class="lg:hidden flex items-center gap-3 mb-10">
            <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <span class="material-symbols-rounded text-white text-xl">flight_takeoff</span>
            </div>
            <h2 class="text-xl font-bold text-slate-900 tracking-tight">TravelMS</h2>
          </div>
    
          <div class="text-center lg:text-left mb-10">
            <h2 class="text-3xl font-extrabold text-slate-900 tracking-tight mb-3">Welcome back</h2>
            <p class="text-slate-500 font-medium text-sm sm:text-base">Please enter your credentials to safely access your workspace.</p>
          </div>
          
          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6" autocomplete="on" method="post">
            <div *ngIf="errorMsg()" class="p-4 bg-red-50 text-red-600 border border-red-100 rounded-xl text-sm flex items-start gap-3 animate-fade-in shadow-sm">
              <span class="material-symbols-rounded text-red-500 text-xl">error</span>
              <span class="pt-0.5">{{ errorMsg() }}</span>
            </div>
            
            <div class="space-y-1.5 focus-within:text-blue-600 text-slate-600 transition-colors">
              <label for="login-email" class="block text-sm font-semibold mb-2">Email Address</label>
              <div class="relative group">
                <span class="material-symbols-rounded absolute left-4 w-5 h-5 flex items-center justify-center top-1/2 -translate-y-1/2 text-[22px] transition-colors group-focus-within:text-blue-600 text-slate-400">mail</span>
                <input id="login-email" name="username" type="email" formControlName="email" autocomplete="username email" autocapitalize="none" spellcheck="false"
                       class="w-full pl-12 pr-4 py-3.5 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-800 font-medium placeholder:text-slate-400 placeholder:font-normal shadow-sm"
                       placeholder="yourEmail@gmail.com" />
              </div>
            </div>
            
            <div class="space-y-1.5 focus-within:text-blue-600 text-slate-600 transition-colors">
              <div class="flex items-center justify-between mb-2">
                <label for="login-password" class="block text-sm font-semibold">Password</label>
                <a href="#" class="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors">Forgot password?</a>
              </div>
              <div class="relative group">
                <span class="material-symbols-rounded absolute left-4 w-5 h-5 flex items-center justify-center top-1/2 -translate-y-1/2 text-[22px] transition-colors group-focus-within:text-blue-600 text-slate-400">lock</span>
                <input id="login-password" name="password" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="current-password"
                       class="w-full pl-12 pr-12 py-3.5 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-800 font-medium placeholder:text-slate-400 placeholder:font-normal shadow-sm"
                       placeholder="••••••••••••" />
                <button type="button"
                        (click)="togglePasswordVisibility()"
                        class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                        [attr.aria-pressed]="showPassword()">
                  <span class="material-symbols-rounded text-[20px]">{{ showPassword() ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
            </div>

            <div class="flex items-center justify-between gap-4 text-sm">
              <label class="inline-flex items-center gap-2 text-slate-500">
                <input type="checkbox" formControlName="rememberMe" class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500">
                <span>Remember on this browser</span>
              </label>
              <span class="text-xs text-slate-400">Allows fast browser autofill.</span>
            </div>
            
            <div class="pt-2">
              <button type="submit" [disabled]="form.invalid || busy()"
                      class="relative w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg shadow-blue-500/30 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:opacity-60 disabled:shadow-none disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98] overflow-hidden group">
                <div class="absolute inset-0 w-full h-full bg-white/20 -translate-x-full group-hover:animate-shimmer"></div>
                <div class="flex items-center">
                  <span *ngIf="submitLoading()" class="material-symbols-rounded animate-spin mr-2">progress_activity</span>
                  <span *ngIf="!submitLoading()">Sign In to Dashboard</span>
                  <span *ngIf="submitLoading()">Signing In...</span>
                </div>
              </button>
            </div>

            <div class="relative py-1">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-slate-200"></div>
              </div>
              <div class="relative flex justify-center">
                <span class="bg-white px-3 text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">or</span>
              </div>
            </div>

            <button type="button"
                    (click)="startGoogleLogin()"
                    [disabled]="busy()"
                    class="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
              <span *ngIf="googleLoading()" class="material-symbols-rounded animate-spin text-lg text-blue-600">progress_activity</span>
              <svg *ngIf="!googleLoading()" class="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-.9 2.2-1.9 2.9l3.1 2.4c1.8-1.7 2.8-4.1 2.8-6.9 0-.7-.1-1.4-.2-2H12z"/>
                <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.5l-3.1-2.4c-.9.6-2 .9-3.5.9-2.6 0-4.8-1.8-5.6-4.1H3.3v2.5C5 19.7 8.2 22 12 22z"/>
                <path fill="#4A90E2" d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.6H3.3C2.5 9.1 2 10.5 2 12s.5 2.9 1.3 4.4l3.1-2.5z"/>
                <path fill="#FBBC05" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 3.1 14.7 2 12 2 8.2 2 5 4.3 3.3 7.6l3.1 2.5C7.2 7.8 9.4 6 12 6z"/>
              </svg>
              <span>{{ googleLoading() ? 'Redirecting to Google...' : 'Continue with Google' }}</span>
            </button>
          </form>
          
          <div class="mt-8 pt-8 border-t border-slate-100 text-center text-sm text-slate-500">
            <p>Protected by reCAPTCHA and subject to the <a href="#" class="text-blue-600 hover:underline">Privacy Policy</a> and <a href="#" class="text-blue-600 hover:underline">Terms of Service</a>.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes blob {
      0% { transform: translate(0px, 0px) scale(1); }
      33% { transform: translate(30px, -50px) scale(1.1); }
      66% { transform: translate(-20px, 20px) scale(0.9); }
      100% { transform: translate(0px, 0px) scale(1); }
    }
    .animate-blob {
      animation: blob 7s infinite;
    }
    .animation-delay-2000 {
      animation-delay: 2s;
    }
    @keyframes pulse-slow {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: .7; transform: scale(1.05); }
    }
    .animate-pulse-slow {
      animation: pulse-slow 8s infinite;
    }
    @keyframes fade-in {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .animate-fade-in {
      animation: fade-in 0.3s ease-out forwards;
    }
    @keyframes shimmer {
      100% { transform: translateX(100%); }
    }
    .animate-shimmer {
      animation: shimmer 1.5s infinite;
    }
  `]
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private store = inject(Store);
  private authService = inject(AuthService);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  loading = this.store.selectSignal(selectAuthLoading);
  errorMsg = this.store.selectSignal(selectAuthError);
  isAuthenticated = this.store.selectSignal(selectIsAuthenticated);
  defaultRoute = this.store.selectSignal(selectDefaultRoute);
  submitLoading = signal(false);
  submitRequestObserved = signal(false);
  googleLoading = signal(false);
  showPassword = signal(false);
  busy = computed(() => this.submitLoading() || this.googleLoading());

  constructor() {
    effect(() => {
      if (!this.submitLoading()) {
        this.submitRequestObserved.set(false);
        return;
      }

      if (this.loading()) {
        this.submitRequestObserved.set(true);
        return;
      }

      if (this.submitRequestObserved()) {
        this.submitLoading.set(false);
      }
    });
  }

  ngOnInit() {
    if (this.isAuthenticated()) {
      this.router.navigate([this.defaultRoute()]);
      return;
    }

    this.restoreRememberedEmail();
    void this.restoreBrowserCredential();
  }

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    rememberMe: [true]
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.store.dispatch(AuthActions.clearError());
    this.submitLoading.set(true);

    const { email, password, rememberMe } = this.form.getRawValue();
    const normalizedEmail = (email || '').trim();
    const normalizedPassword = password || '';

    this.persistRememberedEmail(rememberMe ?? false, normalizedEmail);
    void this.storeBrowserCredential(rememberMe ?? false, normalizedEmail, normalizedPassword);

    this.store.dispatch(AuthActions.login({
      credentials: {
        email: normalizedEmail,
        password: normalizedPassword
      }
    }));
  }

  startGoogleLogin() {
    if (this.googleLoading()) {
      return;
    }

    this.store.dispatch(AuthActions.clearError());
    this.googleLoading.set(true);

    this.authService.getGoogleAuthUrl()
      .pipe(finalize(() => this.googleLoading.set(false)))
      .subscribe({
        next: ({ redirectUrl }) => {
          if (!redirectUrl) {
            this.store.dispatch(AuthActions.loginFailure({ error: { message: 'Google login URL was not returned by the server.' } }));
            return;
          }

          window.location.href = this.toFrontendGoogleCallbackUrl(redirectUrl);
        },
        error: error => {
          this.store.dispatch(AuthActions.loginFailure({ error }));
        }
      });
  }

  togglePasswordVisibility() {
    this.showPassword.update(value => !value);
  }

  private toFrontendGoogleCallbackUrl(redirectUrl: string): string {
    if (!this.isBrowser) {
      return redirectUrl;
    }

    try {
      const url = new URL(redirectUrl);
      url.searchParams.set('redirect_uri', `${window.location.origin}/auth/google/callback`);
      return url.toString();
    } catch {
      return redirectUrl;
    }
  }

  private restoreRememberedEmail() {
    if (!this.isBrowser) {
      return;
    }

    const rememberedEmail = window.localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (!rememberedEmail) {
      return;
    }

    this.form.patchValue({
      email: rememberedEmail,
      rememberMe: true
    });
  }

  private persistRememberedEmail(rememberMe: boolean, email: string) {
    if (!this.isBrowser) {
      return;
    }

    if (rememberMe && email) {
      window.localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
      return;
    }

    window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
  }

  private async restoreBrowserCredential() {
    if (!this.isBrowser || !('credentials' in navigator)) {
      return;
    }

    try {
      const credential = (await navigator.credentials.get({
        password: true,
        mediation: 'optional'
      } as CredentialRequestOptions)) as BrowserCredential | null;

      if (!credential?.id) {
        return;
      }

      this.form.patchValue({
        email: credential.id,
        password: credential.password ?? this.form.controls.password.value,
        rememberMe: true
      });
    } catch {
    }
  }

  private async storeBrowserCredential(rememberMe: boolean, email: string, password: string) {
    if (!rememberMe || !this.isBrowser || !email || !password) {
      return;
    }

    const credentialConstructor = (window as Window & {
      PasswordCredential?: new (
        data: { id: string; password: string; name?: string }
      ) => Credential;
    }).PasswordCredential;

    if (!credentialConstructor || !('credentials' in navigator)) {
      return;
    }

    try {
      const credential = new credentialConstructor({
        id: email,
        password,
        name: email
      });

      await navigator.credentials.store(credential);
    } catch {
    }
  }
}
