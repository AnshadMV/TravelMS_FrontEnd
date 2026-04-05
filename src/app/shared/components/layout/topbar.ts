import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../store/features/auth/actions';
import { selectAuthError, selectAuthLoading, selectAuthRoleNames, selectAuthUser, selectIsTenantUser } from '../../../store/features/auth/selectors';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="h-full flex items-center justify-between px-6"
            [class.text-slate-900]="isTenantUser()"
            [class.text-white]="!isTenantUser()">
      <div class="font-medium flex items-center gap-2" [class.text-slate-600]="isTenantUser()" [class.text-slate-400]="!isTenantUser()">
        <span class="material-symbols-rounded text-indigo-500 text-base">{{ isTenantUser() ? 'apartment' : 'admin_panel_settings' }}</span>
        <!-- {{ 'Platform Administration' }}
        <span class="material-symbols-rounded text-indigo-500 text-base">shield</span> -->
                  <span class="text-indigo-700 font-semibold"> Platform Administration </span>
                  
      </div>

      <div class="flex items-center gap-4">
        <div class="flex items-center gap-3">
          <div class="text-right hidden md:block">
            <div class="text-sm font-medium" [class.text-slate-900]="isTenantUser()" [class.text-white]="!isTenantUser()">{{ currentUser()?.email }}</div>
            <div class="text-xs" [class.text-slate-500]="isTenantUser()" [class.text-slate-400]="!isTenantUser()">{{ roleLabel() }}</div>
          </div>
          <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold shadow-inner cursor-pointer select-none transition-all duration-200 hover:scale-110 hover:ring-2 hover:ring-blue-400 hover:ring-offset-2"
               [class.bg-blue-100]="isTenantUser()"
               [class.text-blue-700]="isTenantUser()"
               [class.bg-navy-700]="!isTenantUser()"
               [class.text-blue-400]="!isTenantUser()"
               [class.ring-offset-white]="isTenantUser()"
               [class.ring-offset-navy-900]="!isTenantUser()"
               (click)="openProfilePopup()"
               title="View Profile">
            {{ (currentUser()?.email?.charAt(0) || 'A') | uppercase }}
          </div>
        </div>
        <div class="w-px h-6" [class.bg-slate-200]="isTenantUser()" [class.bg-navy-800]="!isTenantUser()"></div>
        <button (click)="logout()" class="transition-colors flex items-center gap-2 text-sm font-medium"
                [class.text-slate-500]="isTenantUser()"
                [class.hover:text-red-500]="isTenantUser()"
                [class.text-slate-400]="!isTenantUser()"
                [class.hover:text-red-400]="!isTenantUser()">
          <span class="material-symbols-rounded text-lg">logout</span> Logout
        </button>
      </div>
    </header>

    <div *ngIf="showProfilePopup"
         class="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
         (click)="closeProfilePopup()">
    </div>

    <div *ngIf="showProfilePopup"
         class="profile-popup fixed z-50 top-16 right-4 w-[480px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
      <div class="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 shrink-0">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <span class="material-symbols-rounded text-white text-base">person</span>
          </div>
          <div>
            <div class="text-white font-semibold text-sm">My Profile</div>
          </div>
        </div>
        <button (click)="closeProfilePopup()"
                class="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center transition-colors">
          <span class="material-symbols-rounded text-white text-sm">close</span>
        </button>
      </div>

      <div *ngIf="!profileLoading() && profileResponse()" class="flex items-center gap-2 px-5 py-2 bg-emerald-50 border-b border-emerald-100 shrink-0">
        <div class="w-2 h-2 rounded-full bg-emerald-500"></div>
        <span class="text-emerald-700 text-xs font-medium">
          {{ profileResponse()?.message }}
        </span>
      </div>

      <div *ngIf="profileLoading()" class="flex flex-col items-center justify-center py-14 gap-3">
        <div class="w-8 h-8 border-[3px] border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
        <span class="text-slate-400 text-sm">Fetching profile...</span>
      </div>

      <div *ngIf="!profileLoading() && profileError()" class="flex flex-col items-center justify-center py-12 gap-3 px-6">
        <span class="material-symbols-rounded text-red-400 text-4xl">error_outline</span>
        <p class="text-red-500 text-sm text-center">{{ profileError() }}</p>
        <button (click)="fetchProfile()"
                class="px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs rounded-lg transition-colors font-medium">
          Retry
        </button>
      </div>

      <div *ngIf="!profileLoading() && profileResponse() && !profileError()" class="flex-1 overflow-y-auto">
        <div class="px-5 py-4 space-y-5">
          <section>
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Identity</div>
            <div class="space-y-1">
              <div *ngFor="let field of identityFields()" class="flex items-start justify-between py-2 px-3 rounded-lg bg-slate-50 gap-4">
                <span class="text-xs text-slate-500 font-medium whitespace-nowrap mt-px">{{ field.label }}</span>
                <span class="text-xs font-mono break-all text-right"
                      [class.text-slate-800]="field.value !== '-'"
                      [class.text-slate-300]="field.value === '-'">{{ field.value }}</span>
              </div>
            </div>
          </section>

          <section>
            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Roles & Permissions</div>

            <div *ngIf="profileResponse()?.data?.roles?.length; else noRoles">
              <div *ngFor="let role of profileResponse()?.data?.roles"
                   class="rounded-xl border border-slate-200 overflow-hidden mb-3">
                <div class="flex items-center gap-2 px-3 py-2.5 bg-gradient-to-r from-indigo-50 to-blue-50 border-b border-slate-200">
                  <span class="material-symbols-rounded text-indigo-500 text-base">shield</span>
                  <span class="text-indigo-700 font-semibold text-sm">{{ role.roleName }}</span>
                  <span class="ml-auto text-xs font-medium text-indigo-500 bg-indigo-100 px-2 py-0.5 rounded-full">
                    {{ role.permissions?.length || 0 }} permissions
                  </span>
                </div>
                <div class="px-3 py-3 flex flex-wrap gap-1.5">
                  <span *ngFor="let perm of role.permissions"
                        class="px-2 py-0.5 text-[10px] font-mono rounded-md bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-default leading-5">
                    {{ perm }}
                  </span>
                </div>
              </div>
            </div>
            <ng-template #noRoles>
              <div class="text-xs text-slate-400 text-center italic py-3">No roles assigned</div>
            </ng-template>
          </section>

          <section>
            <button (click)="showRawJson = !showRawJson"
                    class="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors mb-2">
              <span class="material-symbols-rounded text-sm">{{ showRawJson ? 'expand_less' : 'data_object' }}</span>
              {{ showRawJson ? 'Hide' : 'Show' }} raw JSON response
            </button>
            <pre *ngIf="showRawJson"
                 class="text-[11px] bg-slate-900 text-emerald-400 p-4 rounded-xl overflow-x-auto leading-relaxed font-mono whitespace-pre-wrap break-all">{{ profileResponse() | json }}</pre>
          </section>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-popup {
      animation: popIn 0.22s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
    }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(-10px) scale(0.96); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `]
})
export class Topbar {
  private store = inject(Store);
  currentUser = this.store.selectSignal(selectAuthUser);
  isTenantUser = this.store.selectSignal(selectIsTenantUser);
  profileLoading = this.store.selectSignal(selectAuthLoading);
  profileError = this.store.selectSignal(selectAuthError);
  roleNames = this.store.selectSignal(selectAuthRoleNames);

  roleLabel = computed(() => {
    const roles = this.roleNames();
    if (!roles.length) {
      return this.isTenantUser() ? 'Tenant User' : 'Platform Admin';
    }

    return roles
      .map(role => role.split(' ').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '))
      .join(', ');
  });

  showProfilePopup = false;
  showRawJson = false;
  profileResponse = computed(() => this.currentUser() ? ({
    message: 'Profile synced from the server session.',
    data: this.currentUser()
  }) : null);

  identityFields = computed(() => {
    const data = this.profileResponse()?.data;
    if (!data) {
      return [];
    }

    return [
      { label: 'User ID', value: this.formatValue(data.userId) },
      { label: 'Tenant ID', value: this.formatValue(data.tenantId) },
      { label: 'Tenant Name', value: this.formatValue(data.tenantName) },
      { label: 'Code', value: this.formatValue(data.code) },
      { label: 'Last Login', value: this.formatValue(data.lastLoginedAt) },
      { label: 'Tenant Status', value: this.formatValue(data.tenantStatus) },
      { label: 'Subscription', value: this.formatValue(data.tenantSubscription) },
      { label: 'Verification', value: this.formatValue(data.tenantVerification) },
    ];
  });

  openProfilePopup() {
    this.showProfilePopup = true;
    this.showRawJson = false;
    this.fetchProfile();
  }

  closeProfilePopup() {
    this.showProfilePopup = false;
  }

  fetchProfile() {
    this.store.dispatch(AuthActions.loadProfile({ suppressError: false }));
  }

  private formatValue(value: unknown): string {
    if (value == null || value === '') {
      return '-';
    }

    return typeof value === 'object' ? JSON.stringify(value) : String(value);
  }

  logout() {
    this.store.dispatch(AuthActions.logout());
  }
}
